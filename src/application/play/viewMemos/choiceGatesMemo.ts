import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';
import {
  canConfirmAssignUnitSupport,
  canConfirmIssueCommand,
  canConfirmPerformRangedAttack,
  commitRefuseEvent,
  hasStagedUndo,
} from '../selection';
import type { SeatPlayViewMemoArgs } from './seatPlayViewMemoTypes';

/**
 * Which rail buttons are enabled.
 * Each gate is false while a choice is in flight. The predicates themselves
 * live with the selection phase that owns the draft.
 */
interface ChoiceGatesMemo {
  canRefuseCommit: Accessor<boolean>;
  canDoneIssuing: Accessor<boolean>;
  canConfirmIssue: Accessor<boolean>;
  canConfirmPerformRanged: Accessor<boolean>;
  canConfirmAssignUnitSupport: Accessor<boolean>;
  canUndo: Accessor<boolean>;
  canRetry: Accessor<boolean>;
}

function createChoiceGatesMemo(args: SeatPlayViewMemoArgs): ChoiceGatesMemo {
  // Refuse exists only when the rules still offer a refuse event.
  const canRefuseCommit = createMemo(
    () =>
      commitRefuseEvent(args.legalOptions()) !== undefined &&
      !args.choicePending(),
  );

  // Done-issuing is its own choice, or a flag on the issue-command options.
  const canDoneIssuing = createMemo(() => {
    const options = args.legalOptions();
    if (options === undefined || args.choicePending()) {
      return false;
    }
    if (options.choiceType === 'doneIssuingCommands') {
      return true;
    }
    const issuing =
      options.choiceType === 'issueCommand' && options.canDoneIssuing;
    return issuing;
  });

  const canConfirmIssue = createMemo(
    () => canConfirmIssueCommand(args.selection()) && !args.choicePending(),
  );
  const canConfirmPerformRanged = createMemo(
    () =>
      canConfirmPerformRangedAttack(args.selection()) && !args.choicePending(),
  );
  const confirmAssignSupport = createMemo(
    () =>
      canConfirmAssignUnitSupport(args.selection(), args.legalOptions()) &&
      !args.choicePending(),
  );
  const canUndo = createMemo(
    () => hasStagedUndo(args.selection()) && !args.choicePending(),
  );

  // Retry after a rejection, or when options are back and the last send is remembered.
  const canRetry = createMemo(
    () =>
      args.lastAttempt() !== undefined &&
      !args.choicePending() &&
      (args.choiceRejected() !== undefined ||
        args.legalOptions() !== undefined),
  );

  const gates: ChoiceGatesMemo = {
    canRefuseCommit,
    canDoneIssuing,
    canConfirmIssue,
    canConfirmPerformRanged,
    canConfirmAssignUnitSupport: confirmAssignSupport,
    canUndo,
    canRetry,
  };
  return gates;
}

export { createChoiceGatesMemo };
export type { ChoiceGatesMemo };
