import type { SeatSelection } from '../../core/types/seatSelection';

/** The unit and path are each one submitted choice; undo only drops the ride. */
export function undoMoveUnit(
  selection: Extract<SeatSelection, { kind: 'moveUnit' }>,
): SeatSelection {
  return { ...selection, bringCommander: false };
}
