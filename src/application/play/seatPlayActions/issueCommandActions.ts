import { buildIssueCommandSubmit, buildNoOrdersSubmit } from '@selection';
import type { SeatPlayActionsDeps } from './types';

/**
 * The handlers for issuing orders (§4.3.1): send the staged orders, or issue
 * none. Owns no state.
 */
export function createIssueCommandActions(deps: SeatPlayActionsDeps): {
  onConfirmIssueCommand: () => void;
  onIssueNoOrders: () => void;
} {
  return {
    onConfirmIssueCommand: () => {
      const options = deps.legalOptions();

      // TODO(wrong): a soft guard behind the gate `canConfirmIssue` (`choiceGatesMemo`), which enables Confirm only for a ready draft under issue-commands options. Settle by throwing.
      if (options === undefined) {
        return;
      }

      // The orders as the draft stages them; `undefined` unless they are
      // ready (§4.3.2, §4.3.3).
      const event = buildIssueCommandSubmit(options, deps.selection());

      // TODO(wrong): same gate; a Confirm that reaches here with an unready draft was enabled wrongly.
      if (event !== undefined) {
        deps.submit(event);
      }
    },
    onIssueNoOrders: () => {
      // Ordering nobody is open whenever orders are asked for (§4.3.2,
      // §4.3.3).
      const event = buildNoOrdersSubmit(deps.legalOptions());

      // TODO(wrong): a soft second guard behind the gate `canIssueNoOrders` (`choiceGatesMemo`). Settle by throwing.
      if (event !== undefined) {
        deps.submit(event);
      }
    },
  };
}
