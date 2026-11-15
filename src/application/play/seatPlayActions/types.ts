import type { Accessor } from 'solid-js';
import type {
  GameState,
  LegalPlayerChoiceOptions,
  PlayerChoiceEvent,
  UnitFacing,
  UnitInstance,
  UnitSupport,
} from '@classicalmoser/prevail-rules/domain';
import type { ChoiceListItem, SeatSelection } from '@selection';
import type { SeatSubmission } from '../session/createSeatSubmission';

/**
 * What the click handlers may use. `useSeatPlaySession` builds it and owns
 * every
 * signal behind it; the handlers read the accessors and write only through
 * `submission`, `setSelection` and `submit`. It lives as long as the seat's
 * page.
 */
interface SeatPlayActionsDeps {
  /** The choice in flight: a click on the draft stops waiting, and retry resends the last attempt. */
  submission: Pick<SeatSubmission, 'lastAttempt' | 'release' | 'dismiss'>;
  /**
   * What the rules say is owed to this seat now; `undefined` when nothing is.
   */
  legalOptions: () => LegalPlayerChoiceOptions | undefined;
  /** The staged draft. */
  selection: () => SeatSelection;
  /**
   * Replaces the staged draft. Every handler that stages a pick calls it.
   */
  // TODO(composition): this is the selection signal's raw setter, handed to about twelve handlers and two sync effects, so no one can say who changes the draft. DESIGN: a module receives a named writer, as `submission` does. Settle by a `createSeatDraft` owner with transitions (stage, reset, undo) in place of this member.
  setSelection: (selection: SeatSelection) => void;
  /** The game as the seat sees it; `undefined` until the first snapshot. */
  gameState: Accessor<GameState | undefined>;
  /** Sends a finished choice to the server through `submitPlayerChoice`. */
  submit: (choice: PlayerChoiceEvent) => void;
}

/**
 * One handler per click the seat can make. `createSeatPlayActions` builds them;
 * `useSeatPlaySession` wraps some (ids to items, hand cards to the right
 * handler) and hands them to the page as `PlayViewIntents`.
 */
interface SeatPlayActions {
  /** A board cell was clicked; the text is read as a coordinate. */
  onCellClick: (coordinate: string) => void;
  /** A facing arrow on a cell was clicked. */
  onFacingClick: (coordinate: string, facing: UnitFacing) => void;
  /** A list button was picked; its event is sent as it is. */
  onChoiceItem: (item: ChoiceListItem) => void;
  /** A unit in the setup strip was picked to place next. */
  onSelectSetupUnit: (unit: UnitInstance) => void;
  /** An offered command was picked, by its place in the offer. */
  onSelectIssueCommand: (index: number) => void;
  /** Confirm: send the staged command order. */
  onConfirmIssueCommand: () => void;
  /** Stop issuing; the rest of the orders are forfeited (§4.3.3). */
  onDoneIssuingCommands: () => void;
  /** Decline the commitment offered (§8.3). */
  onRefuseCommit: () => void;
  /** Confirm: send the staged shot. */
  onConfirmPerformRangedAttack: () => void;
  /** Flip whether the commander rides with the moving unit (§4.3.10). */
  onToggleBringCommander: () => void;
  /** Confirm: send the unit support assignment (§10.4.4). */
  onConfirmAssignUnitSupport: () => void;
  /** A support category was picked as the one unit clicks fill. */
  onSelectAssignUnitSupportCard: (card: { unitSupport: UnitSupport }) => void;
  /** A hand card was picked for, or taken out of, the rout discard (§9.3.2). */
  onToggleRoutCard: (cardId: string) => void;
  /** A hand card was picked for a card choice or a commitment. */
  onChooseCardId: (cardId: string) => void;
  /** Take back the last staged pick. */
  onUndo: () => void;
  /** Start the choice again with an empty draft. */
  onResetSelection: () => void;
  /**
   * Send again the choice the last rejection or lost socket left unanswered.
   */
  onRetryLastChoice: () => void;
  /** Dismiss the rejection notice. */
  clearRejection: () => void;
}

export type { SeatPlayActionsDeps, SeatPlayActions };
