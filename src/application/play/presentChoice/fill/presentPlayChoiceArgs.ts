import type {
  Command,
  Coordinate,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type { CombatContextView } from '@stateViews';
import type { ChoiceListItem, SeatSelection } from '@selection';

/**
 * Everything the choice rail needs besides the rules options themselves.
 * Gates (`canUndo`, `canConfirm*`) are already decided. This object does not
 * re-check them. A presenter only copies the gate that belongs on its choice.
 */
interface PresentPlayChoiceArgs {
  /**
   * The rules' options for the choice owed; `undefined` when none is owed to
   * this seat.
   */
  legalOptions: LegalPlayerChoiceOptions | undefined;
  /** The staged draft, which hints read to say what is picked so far. */
  selection: SeatSelection;
  clickableUnits: readonly Coordinate[];
  /** A choice is in flight. */
  choicePending: boolean;
  /** Undo is allowed; decided by `choiceGatesMemo`. */
  canUndo: boolean;
  /** The rules offered a decline for this commitment (§8.3). */
  canRefuseCommit: boolean;
  /** The staged issue-command order may be sent. */
  canConfirmIssue: boolean;
  /** The seat may stop issuing (§4.3.3). */
  canDoneIssuing: boolean;
  /** The staged shot may be sent. */
  canConfirmPerformRanged: boolean;
  /** The staged unit support assignment may be sent (§10.4.5). */
  canConfirmAssignUnitSupport: boolean;
  /** How many units the support draft has not yet given a place (§10.4.4). */
  unsupportedUnits: number;
  /** The buttons of a list-style choice, from `choiceListItems`. */
  choiceItems: readonly ChoiceListItem[];
  /** The offered commands, worded, from `issueCommandLabels`. */
  issueCommands: readonly {
    index: number;
    label: string;
    command: Command;
  }[];
  /** The melee the choice is about, for its rail heading. */
  // TODO(misleading): no presenter in `kinds/` reads `combatContext`; it is passed to `presentPlayChoice` and dropped. Settle by finding where the melee rail wants it, or by removing the argument.
  combatContext: CombatContextView | undefined;
  /** What a commit choice is for, in words; undefined outside a commit. */
  commitSubject: string | undefined;
  /** The mover's commander stands in its space and may ride along. */
  commanderWithMover: boolean;
  /** True when the setup roster still has units to place. */
  hasSetupUnits: boolean;
}

export type { PresentPlayChoiceArgs };
