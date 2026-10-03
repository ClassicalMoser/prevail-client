import type { SeatSelection } from '@application/play/selection/core/types';

export function initialMoveUnitSelection(): SeatSelection {
  const selection: SeatSelection = {
    kind: 'moveUnit',
    unit: undefined,
    destinations: [],
  };
  return selection;
}
