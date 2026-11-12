import type { SeatSelection } from '@selection/core/types/seatSelection';

/** Flip whether the commander rides with the moving unit. */
export function toggleBringCommander(selection: SeatSelection): SeatSelection {
  if (selection.kind !== 'moveUnit') {
    return selection;
  }
  return { ...selection, bringCommander: !selection.bringCommander };
}
