import type { SeatSelection } from '@selection/core/types/seatSelection';

export function initialMoveUnitSelection(): SeatSelection {
  const selection: SeatSelection = { kind: 'moveUnit', bringCommander: false };
  return selection;
}
