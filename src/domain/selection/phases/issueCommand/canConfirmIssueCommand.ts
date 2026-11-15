import type { SeatSelection } from '@selection/core/types/seatSelection';

/**
 * Confirm when the draft spends 1..`command.number` units (number is a cap),
 * or a non-empty line for `size: 'lines'`.
 */
// Called by `choiceGatesMemo` for the Confirm button and by
// `buildIssueCommandSubmit`.
export function canConfirmIssueCommand(selection: SeatSelection): boolean {
  // Without a command in the draft there is no order to give.
  if (selection.kind !== 'issueCommand' || selection.command === undefined) {
    return false;
  }

  // A units order takes between one unit and the printed number (§4.3.2); the
  // number is a ceiling, not a quota.
  if (selection.command.size === 'units') {
    const count = selection.selected.length;
    return count >= 1 && count <= selection.command.number;
  }

  // A lines order is one line named by both ends (§4.3.5), so Confirm waits for
  // the second end.
  return selection.selected.length > 0 && selection.lineStart !== undefined;
}
