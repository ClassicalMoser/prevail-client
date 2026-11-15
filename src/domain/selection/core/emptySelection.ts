import type { SeatSelection } from './types/seatSelection';

/**
 * The draft of a seat that has nothing staged: no choice is owed, or the
 * choice needs no staging. Called by `selectionForOptions` and
 * `resetStagedSelection`, and by `selectIssueCommand` for a mismatched option.
 */
export function emptySelection(): SeatSelection {
  // The seat holds nothing staged, so nothing is lit by the draft and Undo has
  // nothing to take back.
  return { kind: 'idle' };
}
