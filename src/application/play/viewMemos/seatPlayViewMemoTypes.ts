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
import type {
  CardEconomyView,
  CombatContextView,
  IssuedCommandView,
  PlayCardSlotsView,
} from '@stateViews';
import type { MovePlayback, PlayBoardCellView } from '@board';
import type { ChoiceListItem, SeatSelection } from '@selection';

/**
 * Inputs the seat session already owns.
 * Memos read these accessors. They do not create signals of their own.
 */
interface SeatPlayViewMemoArgs {
  /** What the rules say is owed to this seat; `undefined` when nothing is. */
  legalOptions: Accessor<LegalPlayerChoiceOptions | undefined>;
  /** The staged draft; owned by `useSeatPlaySession`, only read here. */
  selection: Accessor<SeatSelection>;
  /** A choice is in flight; owned by `createSeatSubmission`. */
  choicePending: Accessor<boolean>;
  /**
   * Why the server refused the last choice; owned by `createSeatSubmission`.
   */
  choiceRejected: Accessor<FailValidationResult | undefined>;
  /** The last choice sent or refused, so Retry can be offered. */
  lastAttempt: Accessor<PlayerChoiceEvent | undefined>;
  /** The side this seat plays. */
  side: Accessor<PlayerSide>;
  /** The opponent's or own move being replayed on the board, if any. */
  movePlayback: Accessor<MovePlayback | undefined>;
  /** The game as the seat sees it. */
  gameState: Accessor<GameState | undefined>;
  /** The board cut from that game. */
  board: Accessor<Board | undefined>;
  /** Where the game is in the round. */
  phaseSummary: Accessor<PhaseSummary | undefined>;
  /** Whether the game is on, won or lost. */
  outcome: Accessor<GameOutcome>;
  /** Units routed so far (§9.3), for the pressure chip. */
  routedCount: Accessor<number>;
  /** Sides whose commander is defeated (§4.2.8), for the pressure chip. */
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
  /**
   * Every board cell as drawn: marks, preview, commanded units, replayed move.
   */
  boardCells: Accessor<Readonly<Partial<Record<string, PlayBoardCellView>>>>;
  /** The rail for the choice owed. */
  choicePresentation: Accessor<PlayChoicePresentation | undefined>;
  /** Internal list items with domain events for intent lookup. */
  choiceItemsInternal: Accessor<ChoiceListItem[]>;
  /** The setup strip's groups. */
  setupUnitGroups: Accessor<PlaySetupUnitGroup[]>;
  /** Application-only: next UnitInstance pick per type id. */
  setupUnitPicks: Accessor<ReadonlyMap<string, UnitInstance>>;
  /** The seat's hand with what each card may do now. */
  handCards: Accessor<PlayHandCardView[]>;
  /** Whether deployment is on, so the strip shows. */
  showSetupStrip: Accessor<boolean>;
  /** The commands each side may still issue (§4.3.3). */
  remainingCommandsView: Accessor<PlayRemainingCommandsView>;
  /** What the seat is waiting for; `undefined` when it is not waiting. */
  waitHint: Accessor<string | undefined>;
  /** Units routed and commanders lost, as one chip. */
  pressure: Accessor<string | undefined>;
  /** The decline for a commitment is allowed (§8.3). */
  canRefuseCommit: Accessor<boolean>;
  /** The seat may stop issuing (§4.3.3). */
  canDoneIssuing: Accessor<boolean>;
  /** The staged command order may be sent. */
  canConfirmIssue: Accessor<boolean>;
  /** The staged shot may be sent. */
  canConfirmPerformRanged: Accessor<boolean>;
  /** The staged unit support assignment may be sent. */
  canConfirmAssignUnitSupport: Accessor<boolean>;
  /** The draft holds a pick Undo can take back. */
  canUndo: Accessor<boolean>;
  /** The last choice may be sent again. */
  canRetry: Accessor<boolean>;
  /** The two cards in play this round (§4.1.2). */
  playCardSlots: Accessor<PlayCardSlotsView>;
  /** The orders issued this round. */
  issuedCommands: Accessor<IssuedCommandView[]>;
  /** Card counts in each place for each side (§10.1). */
  cardEconomy: Accessor<CardEconomyView>;
  /** The melee in resolution; `undefined` outside melee. */
  combatContext: Accessor<CombatContextView | undefined>;
  /**
   * The finished notice that the server refused the last choice, with its
   * reason; `undefined` when none is shown.
   */
  choiceRejectedMessage: Accessor<string | undefined>;
}

export type { SeatPlayViewMemoArgs, SeatPlayViewMemos };
