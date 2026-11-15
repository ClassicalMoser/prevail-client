import type { SeatSelection } from '@selection/core/types/seatSelection';

/**
 * The draft for moving one unit: the commander is not brought. Called by
 * `selectionForOptions`; the player may flip it with `toggleBringCommander`.
 */
export function initialMoveUnitSelection(): SeatSelection {
  // The commander stays unless the player says otherwise; it "may stay behind"
  // (§4.3.10).
  const selection: SeatSelection = { kind: 'moveUnit', bringCommander: false };
  // The draft the seat holds while the moving unit's ending is chosen.
  return selection;
}
