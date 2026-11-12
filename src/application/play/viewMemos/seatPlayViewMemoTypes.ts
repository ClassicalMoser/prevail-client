import type {
  Board,
  FailValidationResult,
  GameState,
  LegalPlayerChoiceOptions,
  PlayerChoiceEvent,
  PlayerSide,
  UnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import type { GameOutcome, PhaseSummary } from '@application/gameState';
import type {
  PlayChoicePresentation,
  PlayHandCardView,
  PlayRemainingCommandsView,
  PlaySetupUnitGroup,
} from '@ports';
import type { Accessor } from 'solid-js';
import type { CardEconomyView } from '../stateViews/cardEconomyFromState';
import type { MovePlayback } from '../board/movePlayback';
import type { CombatContextView } from '../stateViews/combatContextFromState';
import type { PlayBoardCellView } from '../board/playBoardCell';
import type {
  IssuedCommandView,
  PlayCardSlotsView,
} from '../stateViews/playVisibility';
import type { ChoiceListItem, SeatSelection } from '../selection';

/**
 * Inputs the seat session already owns.
 * Memos read these accessors. They do not create signals of their own.
 */
interface SeatPlayViewMemoArgs {
  legalOptions: Accessor<LegalPlayerChoiceOptions | undefined>;
  selection: Accessor<SeatSelection>;
  choicePending: Accessor<boolean>;
  choiceRejected: Accessor<FailValidationResult | undefined>;
  lastAttempt: Accessor<PlayerChoiceEvent | undefined>;
  side: Accessor<PlayerSide>;
  /** The opponent's or own move being replayed on the board, if any. */
  movePlayback: Accessor<MovePlayback | undefined>;
  gameState: Accessor<GameState | undefined>;
  board: Accessor<Board | undefined>;
  phaseSummary: Accessor<PhaseSummary | undefined>;
  outcome: Accessor<GameOutcome>;
  routedCount: Accessor<number>;
  lostCommanders: Accessor<readonly PlayerSide[]>;
  /** Unit under the pointer during a move choice. Empty when the pointer has left. */
  movePreviewCoordinate: Accessor<string | undefined>;
}

/**
 * What the play page reads. Built once per session, in {@link createSeatPlayViewMemos}.
 * `choiceItemsInternal` and `setupUnitPicks` stay off the port: the session uses
 * them to turn a button id back into a rules event or a unit instance.
 */
interface SeatPlayViewMemos {
  boardCells: Accessor<Readonly<Partial<Record<string, PlayBoardCellView>>>>;
  choicePresentation: Accessor<PlayChoicePresentation | undefined>;
  /** Internal list items with domain events for intent lookup. */
  choiceItemsInternal: Accessor<ChoiceListItem[]>;
  setupUnitGroups: Accessor<PlaySetupUnitGroup[]>;
  /** Application-only: next UnitInstance pick per type id. */
  setupUnitPicks: Accessor<ReadonlyMap<string, UnitInstance>>;
  handCards: Accessor<PlayHandCardView[]>;
  showSetupStrip: Accessor<boolean>;
  remainingCommandsView: Accessor<PlayRemainingCommandsView>;
  waitHint: Accessor<string | undefined>;
  pressure: Accessor<string | undefined>;
  canRefuseCommit: Accessor<boolean>;
  canDoneIssuing: Accessor<boolean>;
  canConfirmIssue: Accessor<boolean>;
  canConfirmPerformRanged: Accessor<boolean>;
  canConfirmAssignUnitSupport: Accessor<boolean>;
  canUndo: Accessor<boolean>;
  canRetry: Accessor<boolean>;
  playCardSlots: Accessor<PlayCardSlotsView>;
  issuedCommands: Accessor<IssuedCommandView[]>;
  cardEconomy: Accessor<CardEconomyView>;
  combatContext: Accessor<CombatContextView | undefined>;
  choiceRejectedMessage: Accessor<string | undefined>;
}

export type { SeatPlayViewMemoArgs, SeatPlayViewMemos };
