import type { SeatSelection } from '@selection/core/types/seatSelection';

/**
 * Takes back every card picked for the rout discard, not one at a time.
 * Called by `undoStagedSelection`.
 */
export function undoRout(): SeatSelection {
  // Undo returns to no cards picked; a pick is taken back by clicking the card
  // again or by Undo.
  return { kind: 'routDiscard', selectedCardIds: [] };
}
