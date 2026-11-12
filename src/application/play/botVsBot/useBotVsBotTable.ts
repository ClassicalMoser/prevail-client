import type { GameSeatConnectionStatus, PlayHandCardView } from '@ports';
import type {
  Board,
  CommandCard,
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import {
  gameOutcomeFromState,
  phaseLabel,
  projectBoardCells,
} from '@application/gameState';
import type { BoardCellView, GameOutcome } from '@application/gameState';
import { phaseSummaryFromState } from '@application/gameState/phaseSummary';
import { useAuth } from '@application/authContext';
import { useGameBotVsBot } from '@application/serverPortsContext';
import { createEffect, createMemo, createSignal, onCleanup } from 'solid-js';
import type { Accessor } from 'solid-js';
import { commandedUnitsFromState } from '../board/commandedUnitsFromState';
import { markCommandedBoardCells } from '../board/markCommandedBoardCells';
import { handCardsFromState } from '../selection';
import { cardEconomyFromState } from '../stateViews/cardEconomyFromState';
import type { CardEconomyView } from '../stateViews/cardEconomyFromState';
import { playCardSlotsFromState } from '../stateViews/playVisibility';
import type { PlayCardSlotsView } from '../stateViews/playVisibility';
import type { CardFlight } from '../board/cardFlight';
import { hideAnimatedUnit } from '../board/hideAnimatedUnit';
import type { MovePlayback } from '../board/movePlayback';
import { createBotVsBotSession } from './botVsBotSession';
import { botVsBotStepLabel } from './botVsBotStepLabel';
import type { BotVsBotStepStatus } from './botVsBotStepLabel';
import { canStepBotVsBot } from './canStepBotVsBot';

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
  /** Set until the first snapshot lands. */
  isPending: Accessor<boolean>;
  /** Loading, or the connection fault. Absent once a game is on the table. */
  placeholder: Accessor<string | undefined>;
  hasGame: Accessor<boolean>;
  board: Accessor<Board | undefined>;
  boardCells: Accessor<Readonly<Partial<Record<string, BoardCellView>>>>;
  roundNumber: Accessor<number | undefined>;
  phaseLabel: Accessor<string>;
  initiative: Accessor<PlayerSide | undefined>;
  outcome: Accessor<GameOutcome>;
  cardEconomy: Accessor<CardEconomyView>;
  playCardSlots: Accessor<PlayCardSlotsView>;
  whiteHand: Accessor<PlayHandCardView[]>;
  blackHand: Accessor<PlayHandCardView[]>;
  stepLabel: Accessor<string>;
  canStep: Accessor<boolean>;
  stepPending: Accessor<boolean>;
  stepError: Accessor<string | undefined>;
  step: () => void;
  /** Cards about to fly between hand, in-play, and discard. */
  cardFlights: Accessor<CardFlight[]>;
  /** A move to replay on the board. */
  movePlayback: Accessor<MovePlayback | undefined>;
  onMovePlaybackDone: () => void;
}

/**
 * Cards with no legal or selected mark.
 * The watch page shows both hands and does not activate them.
 */
function unmarkedHand(cards: CommandCard[]): PlayHandCardView[] {
  const views = cards.map((card) => {
    const view: PlayHandCardView = {
      card,
      highlight: 'none',
    };
    return view;
  });
  return views;
}

function useBotVsBotTable(gameId: Accessor<string>): UseBotVsBotTableResult {
  const botVsBot = useGameBotVsBot();
  const auth = useAuth();

  const [state, setState] = createSignal<GameState | undefined>();
  const [status, setStatus] =
    createSignal<GameSeatConnectionStatus>('connecting');
  const [stepStatus, setStepStatus] = createSignal<
    BotVsBotStepStatus | undefined
  >();
  const [fault, setFault] = createSignal<string | undefined>();
  const [refusal, setRefusal] = createSignal<string | undefined>();
  const [stepPendingNow, setStepPendingNow] = createSignal(false);
  const [sendStep, setSendStep] = createSignal<(() => boolean) | undefined>();
  const [cardFlights, setCardFlights] = createSignal<CardFlight[]>([]);
  const [movePlayback, setMovePlayback] = createSignal<
    MovePlayback | undefined
  >();

  // Socket lifetime follows the game id. A new game starts from nothing.
  createEffect(() => {
    const id = gameId();
    setState(undefined);
    setStepStatus(undefined);
    setFault(undefined);
    setRefusal(undefined);
    setStepPendingNow(false);
    setMovePlayback(undefined);
    if (id.length === 0) {
      return;
    }
    const session = createBotVsBotSession({
      gameId: id,
      connect: (args) => botVsBot.connect(args),
      getAccessToken: () => auth.getAccessToken(['game:play']),
      readState: state,
      onStatus: setStatus,
      onSnapshot: (snapshot) => {
        setState(snapshot);
        setFault(undefined);
      },
      onFolded: (next) => {
        setState(next);
        setStepStatus('played');
        setRefusal(undefined);
      },
      onCardFlights: setCardFlights,
      onMovePlayback: setMovePlayback,
      onStepRejected: (rejection) => {
        setStepStatus('refused');
        setRefusal(rejection.errorReason);
      },
      onStreamFault: setFault,
      onStepSettled: () => {
        setStepPendingNow(false);
      },
      onSendReady: (send) => {
        setSendStep(() => send);
      },
    });
    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- fire-and-forget connect
    session.start();
    onCleanup(() => {
      session.dispose();
      setSendStep(undefined);
    });
  });

  const hasGame = createMemo((): boolean => state() !== undefined);

  const placeholder = createMemo((): string | undefined => {
    if (state() !== undefined) {
      return undefined;
    }
    const reason = fault();
    if (reason !== undefined) {
      return reason;
    }
    if (status() === 'error' || status() === 'closed') {
      const unavailable = 'This game is not available.';
      return unavailable;
    }
    const loading = 'Loading game…';
    return loading;
  });

  const isPending = createMemo((): boolean => state() === undefined);

  const board = createMemo((): Board | undefined => state()?.boardState);

  const boardCells = createMemo(() => {
    const painted = projectBoardCells(board());
    const commands = commandedUnitsFromState(state());
    const marked = markCommandedBoardCells(painted, board(), commands);
    const shown = hideAnimatedUnit(marked, movePlayback());
    return shown;
  });

  const roundNumber = createMemo(
    (): number | undefined => state()?.currentRoundState.roundNumber,
  );

  const initiative = createMemo(
    (): PlayerSide | undefined => state()?.currentInitiative,
  );

  const phaseText = createMemo((): string => {
    const current = state();
    if (current === undefined) {
      const missing = phaseLabel();
      return missing;
    }
    const label = phaseLabel(phaseSummaryFromState(current));
    return label;
  });

  const outcome = createMemo((): GameOutcome => gameOutcomeFromState(state()));

  const cardEconomy = createMemo(
    (): CardEconomyView => cardEconomyFromState(state()),
  );

  const playCardSlots = createMemo(
    (): PlayCardSlotsView => playCardSlotsFromState(state()),
  );

  const whiteHand = createMemo((): PlayHandCardView[] =>
    unmarkedHand(handCardsFromState(state(), 'white')),
  );

  const blackHand = createMemo((): PlayHandCardView[] =>
    unmarkedHand(handCardsFromState(state(), 'black')),
  );

  const stepLabel = createMemo((): string => botVsBotStepLabel(stepStatus()));

  const canStep = createMemo((): boolean => {
    const allowed =
      status() === 'open' &&
      canStepBotVsBot({
        hasGame: hasGame(),
        pending: stepPendingNow(),
        outcomeOngoing: outcome().status === 'ongoing',
        stepStatus: stepStatus(),
      });
    return allowed;
  });

  const stepError = createMemo((): string | undefined => refusal());

  const step = (): void => {
    const send = sendStep();
    if (send === undefined) {
      return;
    }
    setStepPendingNow(true);
    setRefusal(undefined);
    if (!send()) {
      setStepPendingNow(false);
    }
  };

  const table: UseBotVsBotTableResult = {
    isPending,
    placeholder,
    hasGame,
    board,
    boardCells,
    roundNumber,
    phaseLabel: phaseText,
    initiative,
    outcome,
    cardEconomy,
    playCardSlots,
    whiteHand,
    blackHand,
    stepLabel,
    canStep,
    stepPending: stepPendingNow,
    stepError,
    step,
    movePlayback,
    cardFlights,
    onMovePlaybackDone: () => {
      setMovePlayback(undefined);
    },
  };
  return table;
}

export { useBotVsBotTable };
export type { UseBotVsBotTableResult };
