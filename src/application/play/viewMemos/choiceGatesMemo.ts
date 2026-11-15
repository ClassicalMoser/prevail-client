import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';
import {
  canConfirmAssignUnitSupport,
  canConfirmIssueCommand,
  canConfirmPerformRangedAttack,
  commitRefuseEvent,
  hasStagedUndo,
} from '@selection';
import type { SeatPlayViewMemoArgs } from './seatPlayViewMemoTypes';

/**
 * Which rail buttons are enabled.
 * Each gate is false while a choice is in flight. The predicates themselves
 * live with the selection phase that owns the draft.
 */
interface ChoiceGatesMemo {
  /** The rules still offer a decline for this commitment (§8.3). */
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
}

/**
 * Builds the gates; these are the gates that the action handlers' guards stand
 * behind.
 */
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
    // No choice owed, or one in flight: the player cannot stop issuing now.
    if (options === undefined || args.choicePending()) {
      return false;
    }

    // The rules forced the stop, since no order can be given (§4.3.3).
    if (options.choiceType === 'doneIssuingCommands') {
      return true;
    }
    const issuing =
      options.choiceType === 'issueCommand' && options.canDoneIssuing;

    // The player may stop while orders remain, if the rules allow (§4.3.2,
    // §4.3.3).
    return issuing;
  });

  // The Confirm gates are off while a choice is in flight, so a second press
  // cannot send a second order.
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
  // Undo needs a staged pick, and waits while a choice is in flight.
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

  // The rail copies these; the action handlers' guards stand behind them.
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
