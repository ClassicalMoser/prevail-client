import type {
  Command,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type { CombatContextView } from '@application/play/stateViews/combatContextFromState';
import type {
  ChoiceListItem,
  SeatSelection,
} from '@application/play/selection';

/**
 * Everything the choice rail needs besides the rules options themselves.
 * Gates (`canUndo`, `canConfirm*`) are already decided. This object does not
 * re-check them. A presenter only copies the gate that belongs on its choice.
 */
interface PresentPlayChoiceArgs {
  legalOptions: LegalPlayerChoiceOptions | undefined;
  selection: SeatSelection;
  choicePending: boolean;
  canUndo: boolean;
  canRefuseCommit: boolean;
  canConfirmIssue: boolean;
  canDoneIssuing: boolean;
  canConfirmPerformRanged: boolean;
  canConfirmAssignUnitSupport: boolean;
  choiceItems: readonly ChoiceListItem[];
  issueCommands: readonly {
    index: number;
    label: string;
    command: Command;
  }[];
  combatContext: CombatContextView | undefined;
  /** What a commit choice is for, in words; undefined outside a commit. */
  commitSubject: string | undefined;
  /** The mover's commander stands in its space and may ride along. */
  commanderWithMover: boolean;
  /** True when the setup roster still has units to place. */
  hasSetupUnits: boolean;
}

export type { PresentPlayChoiceArgs };
