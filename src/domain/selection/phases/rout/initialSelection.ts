import type { SeatSelection } from '@selection/core/types/seatSelection';

export function initialRoutSelection(): SeatSelection {
  return { kind: 'routDiscard', selectedCardIds: [] };
}
