import type { SeatSelection } from '@application/play/selection/core/types';

/** The unit and path are each one submitted choice; undo only drops the ride. */
export function undoMoveUnit(
  selection: Extract<SeatSelection, { kind: 'moveUnit' }>,
): SeatSelection {
  return { ...selection, bringCommander: false };
}
