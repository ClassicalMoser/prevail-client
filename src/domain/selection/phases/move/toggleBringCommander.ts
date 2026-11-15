import type { SeatSelection } from '@selection/core/types/seatSelection';

/** Flip whether the commander rides with the moving unit. */
export function toggleBringCommander(selection: SeatSelection): SeatSelection {
  // Called by `moveActions.onToggleBringCommander`, which checks first that a
  // commander stands there (§4.3.10).
  // The ride is staged only while a unit is being moved.
  if (selection.kind !== 'moveUnit') {
    return selection;
  }

  // The draft with the ride flipped; it is read when the arrow is clicked.
  return { ...selection, bringCommander: !selection.bringCommander };
}
