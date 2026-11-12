import type { SeatSelection } from '@selection/core/types/seatSelection';

export function undoRout(): SeatSelection {
  return { kind: 'routDiscard', selectedCardIds: [] };
}
