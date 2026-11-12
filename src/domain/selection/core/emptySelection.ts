import type { SeatSelection } from './types/seatSelection';

export function emptySelection(): SeatSelection {
  return { kind: 'idle' };
}
