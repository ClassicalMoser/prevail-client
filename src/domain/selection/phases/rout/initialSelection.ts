import type { SeatSelection } from '@selection/core/types/seatSelection';

/**
 * The draft for paying a rout: no card picked yet. Called by
 * `selectionForOptions`.
 */
export function initialRoutSelection(): SeatSelection {
  // The player starts with no card chosen for the discard.
  return { kind: 'routDiscard', selectedCardIds: [] };
}
