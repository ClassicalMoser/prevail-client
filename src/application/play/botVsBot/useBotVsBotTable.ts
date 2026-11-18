import type { PlayHandCardView } from '@ports';
import type {
  CommandCard,
  GameState,
} from '@classicalmoser/prevail-rules/domain';
import {
  createGameStateProjections,
  projectBoardCells,
} from '@application/gameState';
import type {
  BoardCellView,
  GameStateProjections,
} from '@application/gameState';
import { useAuth } from '@application/authContext';
import { useGameBotVsBot } from '@application/serverPortsContext';
import { createEffect, createMemo, createSignal, onCleanup } from 'solid-js';
import type { Accessor } from 'solid-js';
import {
  commandedUnitsFromState,
  markCommandedBoardCells,
  markFightingCell,
  hideAnimatedUnit,
} from '@board';
import { handCardsFromState } from '@selection';
import type { CardFlight, MovePlayback } from '@board';
import { createTableStream } from '../session/createTableStream';
import { createTableAnnouncementMemo } from '../viewMemos/tableAnnouncementMemo';
import { createBotVsBotSession } from './botVsBotSession';
import { botVsBotStepLabel, canStepBotVsBot } from '@botVsBot';
import type { BotVsBotStepStatus } from '@botVsBot';

/**
 * A bot-vs-bot table.
 * Both seats are bots, so there is no choice rail. The page watches over a
 * socket as a seat does: a snapshot sets the state, and every event the server
 * applies is folded onto it, so a move can be replayed as it happened.
 * Step asks the server to play one bot choice. Nothing is polled.
 * Hands stay on the rules cards. Nobody here selects, so highlight stays idle.
 * A unit that was issued a command this round gets a stroke. The cell name says the command.
 */
interface UseBotVsBotTableResult {
  /** Loading, or the connection fault. Absent once a game is on the table. */
  placeholder: Accessor<string | undefined>;
  /**
   * The watched game's views: board, round, phase, initiative, outcome, card
   * counts and the cards in play, built as a seat's `core.game` is.
   */
  game: GameStateProjections;
  /** Every cell as drawn, with commanded units marked. */
  boardCells: Accessor<Readonly<Partial<Record<string, BoardCellView>>>>;
  /** White's hand, shown with no marks. */
  whiteHand: Accessor<PlayHandCardView[]>;
  /** Black's hand, shown with no marks. */
  blackHand: Accessor<PlayHandCardView[]>;
  /** The Step button's words. */
  stepLabel: Accessor<string>;
  /**
   * Step may be pressed: the socket is open, a game is on, and no step is in
   * flight.
   */
  canStep: Accessor<boolean>;
  /** A step has been asked for and not yet answered. */
  stepPending: Accessor<boolean>;
  /** What the page's polite live region says; empty before a game. */
  announcement: Accessor<string>;
  /**
   * Why the server played nothing for the last step; `undefined` when there is
   * no notice.
   */
  stepError: Accessor<string | undefined>;
  /** Ask the server to play one bot choice. */
  step: () => void;
  /** Cards about to fly between hand, in-play, and discard. */
  cardFlights: Accessor<CardFlight[]>;
  /** A move to replay on the board. */
  movePlayback: Accessor<MovePlayback | undefined>;
  /** The board finished (or gave up) the replay. */
  onMovePlaybackDone: () => void;
}

/**
 * Cards with no legal or selected mark.
 * The watch page shows both hands and does not activate them.
 */
function unmarkedHand(cards: CommandCard[]): PlayHandCardView[] {
  // Nobody picks here, so no card is legal or selected.
  const views = cards.map((card) => {
    const view: PlayHandCardView = {
      card,
      highlight: 'none',
    };
    return view;
  });
  return views;
}

/**
 * The watch page's hook. It owns, for one watched game: the `GameState` signal
 * (`state`, written by the session's snapshot and fold callbacks only), the
 * step status, the refusal text, whether a step is in flight, and the send
 * function; the socket's status and motion are `createTableStream`'s. All of
 * them live as long as the page, and a new game id empties them (the effect
 * below). The page reads the accessors and calls `step`.
 */
// TODO(composition): the board's cells are still painted here, with `projectBoardCells` and the commanded, fighting and replay marks that `boardCellsMemo` repeats for a seat over `projectPlayBoardCells`. Settle by one cell view and one painter both tables call.
function useBotVsBotTable(gameId: Accessor<string>): UseBotVsBotTableResult {
  // Ports come from context once, here, and are closed over below.
  const botVsBot = useGameBotVsBot();
  const auth = useAuth();

  // The watch's own copy of the game: unlike a seat it does not go through the
  // core store.
  const [state, setState] = createSignal<GameState | undefined>();
  // What the table shows about its socket: status, fault, and motion from the last event.
  const stream = createTableStream();
  // What the last step did, for the button's words: played or refused.
  const [stepStatus, setStepStatus] = createSignal<
    BotVsBotStepStatus | undefined
  >();
  // The server's reason for the last refused step, shown beside the button.
  const [refusal, setRefusal] = createSignal<string | undefined>();
  // A step has been asked for and the server has not answered, so Step is off.
  const [stepPendingNow, setStepPendingNow] = createSignal(false);
  // The socket's step function, stored here by the session; `undefined` when it
  // cannot send.
  const [sendStep, setSendStep] = createSignal<(() => boolean) | undefined>();

  // Socket lifetime follows the game id. A new game starts from nothing.
  // An effect, not a memo: it opens a socket and must close it again, which a
  // memo cannot do. Everything it writes is emptied first, so the last game's
  // board, notice and pending step never show under the next one.
  createEffect(() => {
    const id = gameId();
    setState(undefined);
    setStepStatus(undefined);
    setRefusal(undefined);
    setStepPendingNow(false);
    stream.connecting();

    // No game chosen yet, so there is nothing to watch.
    if (id.length === 0) {
      return;
    }
    const session = createBotVsBotSession({
      gameId: id,
      connect: (args) => botVsBot.connect(args),
      getAccessToken: () => auth.getAccessToken(),
      gameState: state,
      onStatus: stream.statusChanged,
      // The authoritative state replaces the board.
      onSnapshot: (snapshot) => {
        setState(snapshot);
        stream.recovered();
      },
      // An event moved the game on: the board shows it, the button says a step
      // was played, and an old refusal no longer applies.
      onFolded: (next) => {
        setState(next);
        setStepStatus('played');
        setRefusal(undefined);
      },
      // Motion goes to the stream view that owns it.
      onCardFlights: stream.fly,
      onMovePlayback: stream.replay,
      // The server played nothing for the step; the player is told why.
      onStepRejected: (rejection) => {
        setStepStatus('refused');
        setRefusal(rejection.errorReason);
      },
      onStreamFault: stream.faulted,
      // The step is answered, so Step may be pressed again.
      onStepSettled: () => {
        setStepPendingNow(false);
      },
      // Stored through a function so the signal holds the step function and
      // does not call it.
      onSendReady: (send) => {
        setSendStep(() => send);
      },
    });
    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- fire-and-forget connect
    session.start();
    // Leaving the game (or changing it) closes its socket. Without this the
    // old socket would keep writing into the new game's board.
    onCleanup(() => {
      session.dispose();
      setSendStep(undefined);
    });
  });

  // The watched game's views, built over this watch's state as a seat's are
  // over the core store's.
  const game = createGameStateProjections(state);

  // What the player reads in place of the board until a game is on the table.
  const placeholder = createMemo((): string | undefined => {
    // A game is on the table, so there is no placeholder.
    if (state() !== undefined) {
      return undefined;
    }

    // The server sent something unreadable: its own words, so the player knows
    // why there is no board.
    const reason = stream.fault();
    if (reason !== undefined) {
      return reason;
    }

    // The socket failed or shut before a game arrived (the creator-only watch
    // refuses others, so this is also what a stranger sees).
    if (stream.status() === 'error' || stream.status() === 'closed') {
      const unavailable = 'This game is not available.';
      return unavailable;
    }

    // Still connecting, so the player is told the game is coming.
    const loading = 'Loading game…';
    return loading;
  });

  // The board as drawn: no highlights, since nobody picks here; units that were
  // ordered this round are stroked, and a move being replayed travels as a
  // token while its resting cell waits.
  const boardCells = createMemo(() => {
    const painted = projectBoardCells(game.board());
    const commands = commandedUnitsFromState(state());
    const marked = markCommandedBoardCells(painted, commands);
    const fighting = markFightingCell(marked, state());
    const shown = hideAnimatedUnit(fighting, stream.movePlayback());
    return shown;
  });

  // A watcher sees both hands (§10.1); a seat sees only its own.
  const whiteHand = createMemo((): PlayHandCardView[] =>
    unmarkedHand(handCardsFromState(state(), 'white')),
  );

  const blackHand = createMemo((): PlayHandCardView[] =>
    unmarkedHand(handCardsFromState(state(), 'black')),
  );

  // The button's words follow what the last step did.
  const stepLabel = createMemo((): string => botVsBotStepLabel(stepStatus()));

  // Step is allowed only while the socket is open, a game is on and unfinished,
  // and no step is in flight; the rules for that sit in `canStepBotVsBot`.
  const canStep = createMemo((): boolean => {
    const allowed =
      stream.status() === 'open' &&
      canStepBotVsBot({
        hasGame: game.hasGameState(),
        pending: stepPendingNow(),
        outcomeOngoing: game.outcome().status === 'ongoing',
        stepStatus: stepStatus(),
      });
    return allowed;
  });

  const stepError = createMemo((): string | undefined => refusal());

  // What a screen reader hears: the phase, the last step's result or why it
  // failed, the outcome. The step's own words are the turn sentence.
  const announcement = createTableAnnouncementMemo({
    hasGame: game.hasGameState,
    roundNumber: game.roundNumber,
    phaseLabel: game.phaseLabel,
    outcome: game.outcome,
    fault: stream.fault,
    turn: () => {
      const failed = stepError();
      // A failed step is said with its reason, ahead of the ready line.
      if (failed !== undefined) {
        const sentence = `Step failed. ${failed}`;

        // The watcher hears why nothing was played.
        return sentence;
      }
      const ready = stepLabel();

      // The watcher hears what the last step did.
      return ready;
    },
  });

  const step = (): void => {
    const send = sendStep();

    // TODO(wrong): a soft second guard behind the gate `canStep`, which is false unless the socket is open and `onSendReady` has stored a function. Settle by throwing, naming the missing socket.
    if (send === undefined) {
      return;
    }

    // The step is in flight and an old refusal no longer applies.
    setStepPendingNow(true);
    setRefusal(undefined);

    // The socket refused the frame, so no answer is coming: release the wait.
    if (!send()) {
      setStepPendingNow(false);
    }
  };

  // The page reads accessors and calls `step`; no setter leaves this hook.
  const table: UseBotVsBotTableResult = {
    placeholder,
    game,
    boardCells,
    whiteHand,
    blackHand,
    stepLabel,
    canStep,
    stepPending: stepPendingNow,
    announcement,
    stepError,
    step,
    movePlayback: stream.movePlayback,
    cardFlights: stream.cardFlights,
    onMovePlaybackDone: stream.playbackDone,
  };
  return table;
}

export { useBotVsBotTable };
export type { UseBotVsBotTableResult };
