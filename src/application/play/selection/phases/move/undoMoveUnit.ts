import type { SeatSelection } from '@application/play/selection/core/types';

export function undoMoveUnit(
  _selection: Extract<SeatSelection, { kind: 'moveUnit' }>,
): SeatSelection {
  const cleared: SeatSelection = {
    kind: 'moveUnit',
    unit: undefined,
    destinations: [],
  };
  return cleared;
}
