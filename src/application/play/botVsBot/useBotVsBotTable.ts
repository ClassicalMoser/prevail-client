import type { PlayHandCardView } from '@ports';
import type { BotVsBotStepData } from '@classicalmoser/prevail-contracts';
import type {
  Board,
  CommandCard,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import {
  gameOutcomeFromState,
  phaseLabel,
  projectBoardCells,
} from '@application/gameState';
import type { BoardCellView, GameOutcome } from '@application/gameState';
import { phaseSummaryFromState } from '@application/gameState/phaseSummary';
import {
  useBotVsBotGameQuery,
  useStepBotVsBotGameMutation,
} from '@application/queries/games';
import { createMemo, createSignal } from 'solid-js';
import type { Accessor } from 'solid-js';
import { commandedUnitsFromState } from '../board/commandedUnitsFromState';
import { markCommandedBoardCells } from '../board/markCommandedBoardCells';
import { handCardsFromState } from '../selection';
import { cardEconomyFromState } from '../stateViews/cardEconomyFromState';
import type { CardEconomyView } from '../stateViews/cardEconomyFromState';
import { playCardSlotsFromState } from '../stateViews/playVisibility';
import type { PlayCardSlotsView } from '../stateViews/playVisibility';
import { botVsBotStepLabel } from './botVsBotStepLabel';
import { canStepBotVsBot } from './canStepBotVsBot';

/**
 * A bot-vs-bot table.
 * Both seats are bots, so this is not a seat socket and not a choice rail.
 * Get loads the authoritative game. Step plays one bot choice and replaces
 * that game. The query cache is the board: a focus refetch is off so an older
 * get cannot land on top of a step that just finished.
 * Hands stay on the rules cards. Nobody here selects, so highlight stays idle.
 * A unit that was issued a command this round gets a stroke. The cell name says the command.
 */
interface UseBotVsBotTableResult {
  /** Set while the first get has not settled. */
  isPending: Accessor<boolean>;
  /** Loading, or the get error. Absent once a game is on the table. */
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
  const query = useBotVsBotGameQuery(gameId);
  const stepMutation = useStepBotVsBotGameMutation();
  // The game on the query is the board. This is only the last step's status,
  // which the game record does not carry (stuck and already-over look alike).
  const [stepStatus, setStepStatus] = createSignal<
    BotVsBotStepData['status'] | undefined
  >();

  const hasGame = createMemo((): boolean => query.data !== undefined);

  const placeholder = createMemo((): string | undefined => {
    if (query.data !== undefined) {
      return undefined;
    }
    if (query.isError) {
      const error = query.error;
      const message =
        error === null ? 'This game is not available.' : error.message;
      return message;
    }
    const loading = 'Loading game…';
    return loading;
  });

  const isPending = createMemo((): boolean => query.isPending);

  const board = createMemo((): Board | undefined => {
    const game = query.data;
    if (game === undefined) {
      return undefined;
    }
    const boardState = game.gameState.boardState;
    return boardState;
  });

  const boardCells = createMemo(() => {
    const painted = projectBoardCells(board());
    const game = query.data;
    const commands = commandedUnitsFromState(game?.gameState);
    const marked = markCommandedBoardCells(painted, board(), commands);
    return marked;
  });

  const roundNumber = createMemo((): number | undefined => {
    const game = query.data;
    if (game === undefined) {
      return undefined;
    }
    const round = game.gameState.currentRoundNumber;
    return round;
  });

  const initiative = createMemo((): PlayerSide | undefined => {
    const game = query.data;
    if (game === undefined) {
      return undefined;
    }
    const side = game.gameState.currentInitiative;
    return side;
  });

  const phaseText = createMemo((): string => {
    const game = query.data;
    if (game === undefined) {
      const missing = phaseLabel();
      return missing;
    }
    const summary = phaseSummaryFromState(game.gameState);
    const label = phaseLabel(summary);
    return label;
  });

  const outcome = createMemo((): GameOutcome => {
    const game = query.data;
    const state = game === undefined ? undefined : game.gameState;
    const next = gameOutcomeFromState(state);
    return next;
  });

  const cardEconomy = createMemo((): CardEconomyView => {
    const game = query.data;
    const state = game === undefined ? undefined : game.gameState;
    const economy = cardEconomyFromState(state);
    return economy;
  });

  const playCardSlots = createMemo((): PlayCardSlotsView => {
    const game = query.data;
    const state = game === undefined ? undefined : game.gameState;
    const slots = playCardSlotsFromState(state);
    return slots;
  });

  const whiteHand = createMemo((): PlayHandCardView[] => {
    const game = query.data;
    const state = game === undefined ? undefined : game.gameState;
    const cards = handCardsFromState(state, 'white');
    const views = unmarkedHand(cards);
    return views;
  });

  const blackHand = createMemo((): PlayHandCardView[] => {
    const game = query.data;
    const state = game === undefined ? undefined : game.gameState;
    const cards = handCardsFromState(state, 'black');
    const views = unmarkedHand(cards);
    return views;
  });

  const stepLabel = createMemo((): string => {
    const label = botVsBotStepLabel(stepStatus());
    return label;
  });

  const canStep = createMemo((): boolean => {
    const outcomeNow = outcome();
    const ongoing = outcomeNow.status === 'ongoing';
    const allowed = canStepBotVsBot({
      hasGame: hasGame(),
      pending: stepMutation.isPending,
      outcomeOngoing: ongoing,
      stepStatus: stepStatus(),
    });
    return allowed;
  });

  const stepPending = createMemo((): boolean => stepMutation.isPending);

  const stepError = createMemo((): string | undefined => {
    if (!stepMutation.isError) {
      return undefined;
    }
    const error = stepMutation.error;
    if (error === null) {
      const fallback = 'The step failed.';
      return fallback;
    }
    const message = error.message;
    return message;
  });

  const step = (): void => {
    const id = gameId();
    stepMutation.mutate(id, {
      onSuccess: (data) => {
        setStepStatus(data.status);
      },
    });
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
    stepPending,
    stepError,
    step,
  };
  return table;
}

export { useBotVsBotTable };
export type { UseBotVsBotTableResult };
