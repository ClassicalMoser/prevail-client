import type { SeatSelection } from '@selection/core/types/seatSelection';

export function initialIssueCommandSelection(): SeatSelection {
  return {
    kind: 'issueCommand',
    command: undefined,
    selected: [],
    lineStart: undefined,
    legalUnitCoordinates: [],
  };
}
