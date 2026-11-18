import type { PlayHandCardView, TableConnectionStatus } from '@ports';
import type {
  Coordinate,
  GameState,
} from '@classicalmoser/prevail-rules/domain';
import { createGameStateProjections } from '@application/gameState';
import type { GameStateProjections } from '@application/gameState';
import { useAuth } from '@application/authContext';
import { useGameBotVsBot } from '@application/serverPortsContext';
import { createEffect, createMemo, createSignal, onCleanup } from 'solid-js';
import type { Accessor } from 'solid-js';
import { paintBoardCells } from '@board';
import { handCardsFromState } from '@selection';
import type { BoardCellView, CardFlight, MovePlayback } from '@board';
import { createTableStream } from '../session/createTableStream';
import type { TableTimeline } from '../session/createTableStream';
import { handCardViews } from '../stateViews/handCardViews';
import { tablePlaceholder } from '../stateViews/tablePlaceholder';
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
 * Hands are drawn by `handCardViews` as a seat's are. Nobody here selects, so highlight stays idle.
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
  /** The watch socket's state, for the header. */
  connectionStatus: Accessor<TableConnectionStatus>;
  /**
   * A server fault: the stream sent something this client cannot read. Before
   * a game it is the placeholder's words; once a game is on, the header's.
   */
  streamFault: Accessor<string | undefined>;
  /** Every cell as drawn, with commanded units marked. */
  boardCells: Accessor<Readonly<Partial<Record<Coordinate, BoardCellView>>>>;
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
  /** The log and the point shown: the watch can be looked back through. */
  timeline: TableTimeline;
  /** A move to replay on the board. */
  movePlayback: Accessor<MovePlayback | undefined>;
  /** The board finished (or gave up) the replay. */
  onMovePlaybackDone: () => void;
}

/**
 * The watch page's hook. It owns, for one watched game: the `GameState` signal
 * (`state`, written by the session's snapshot and fold callbacks only), the
 * step status, the refusal text, whether a step is in flight, and the send
 * function; the socket's status and motion are `createTableStream`'s. All of
 * them live as long as the page, and a new game id empties them (the effect
 * below). The page reads the accessors and calls `step`.
 */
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
        stream.snapshotted(snapshot);
        stream.recovered();
      },
      // The whole game replaces the board and the log, from its start.
      onRecord: (snapshot, points) => {
        setState(snapshot);
        stream.recorded(points);
        stream.recovered();
      },
      // An event moved the game on: the board shows it, the button says a step
      // was played, and an old refusal no longer applies.
      onFolded: (next, event) => {
        setState(next);
        stream.folded(event, next);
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

  // The state on the table: the present, or the point the watcher looked back
  // to in the log.
  const shown = createMemo(() => stream.shownPast() ?? state());
  // Motion belongs to the present: a past point shows still.
  const live = (): boolean => stream.viewing() === undefined;

  // The watched game's views, built over the state shown, as a seat's are.
  const game = createGameStateProjections(shown);

  // What the player reads in place of the board until a game is on the table,
  // as a seat does.
  const placeholder = createMemo((): string | undefined =>
    tablePlaceholder({
      hasGame: game.hasGameState(),
      fault: stream.fault(),
      status: stream.status(),
    }),
  );

  // The board as drawn: no highlights, since nobody picks here; units that were
  // ordered this round are stroked, and a move being replayed travels as a
  // token while its resting cell waits.
  const boardCells = createMemo(() =>
    paintBoardCells({
      state: shown(),
      movePlayback: live() ? stream.movePlayback() : undefined,
    }),
  );

  // A watcher sees both hands (§10.1); a seat sees only its own.
  const whiteHand = createMemo((): PlayHandCardView[] =>
    handCardViews(handCardsFromState(shown(), 'white')),
  );

  const blackHand = createMemo((): PlayHandCardView[] =>
    handCardViews(handCardsFromState(shown(), 'black')),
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
    connectionStatus: stream.status,
    streamFault: stream.fault,
    boardCells,
    whiteHand,
    blackHand,
    stepLabel,
    canStep,
    stepPending: stepPendingNow,
    announcement,
    stepError,
    step,
    // A move replays only at the present.
    movePlayback: () => (live() ? stream.movePlayback() : undefined),
    // Cards fly only at the present.
    cardFlights: () => (live() ? stream.cardFlights() : []),
    timeline: { log: stream.log, viewing: stream.viewing, view: stream.view },
    onMovePlaybackDone: stream.playbackDone,
  };
  return table;
}

export { useBotVsBotTable };
export type { UseBotVsBotTableResult };
