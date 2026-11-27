import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';
import type {
  LegalPlayerChoiceOptions,
  PlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import {
  buildAssignUnitSupportSubmit,
  buildIssueCommandSubmit,
  buildPerformRangedAttackSubmit,
  commitRefuseEvent,
  hasStagedUndo,
  rulesAccept,
} from '@selection';
import type { SeatSelection } from '@selection';
import type { SeatPlayViewMemoArgs } from './seatPlayViewMemoTypes';

/**
 * Which rail buttons are enabled.
 * Each gate is false while a choice is in flight. A Confirm is enabled when
 * the rules accept the choice the draft builds.
 */
interface ChoiceGatesMemo {
  /** The rules still offer a decline for this commitment (§8.3). */
  canRefuseCommit: Accessor<boolean>;
  /** The seat may issue no orders (§4.3.2, §4.3.3). */
  canIssueNoOrders: Accessor<boolean>;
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

// The builder of one Confirm's choice from the options and the draft.
type BuildSubmit = (
  options: LegalPlayerChoiceOptions,
  selection: SeatSelection,
) => PlayerChoiceEvent | undefined;

/**
 * Builds the gates; these are the gates that the action handlers' guards stand
 * behind.
 */
function createChoiceGatesMemo(args: SeatPlayViewMemoArgs): ChoiceGatesMemo {
  // A Confirm is on when the draft builds a choice the rules accept, and off
  // while a choice is in flight, so a second press cannot send a second one.
  const confirmGate = (build: BuildSubmit): Accessor<boolean> =>
    createMemo(() => {
      const options = args.legalOptions();
      if (options === undefined || args.choicePending()) {
        return false;
      }
      const event = build(options, args.selection());
      return rulesAccept(event, args.gameState());
    });

  // Refuse exists only when the rules still offer a refuse event.
  const canRefuseCommit = createMemo(
    () =>
      commitRefuseEvent(args.legalOptions()) !== undefined &&
      !args.choicePending(),
  );

  // Issuing no orders is always open while orders are asked for: an
  // allocation that orders nobody declines (§4.3.2) or forfeits (§4.3.3).
  const canIssueNoOrders = createMemo(
    () =>
      args.legalOptions()?.choiceType === 'issueCommands' &&
      !args.choicePending(),
  );

  const canConfirmIssue = confirmGate(buildIssueCommandSubmit);
  const canConfirmPerformRanged = confirmGate(buildPerformRangedAttackSubmit);
  const confirmAssignSupport = confirmGate(buildAssignUnitSupportSubmit);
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
    canIssueNoOrders,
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
