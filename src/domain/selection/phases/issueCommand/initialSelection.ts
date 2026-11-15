import type { SeatSelection } from '@selection/core/types/seatSelection';

/**
 * The draft for issuing a command before any command is chosen: no units picked
 * and none lit. Called by `selectionForOptions`, and by the reset and undo
 * paths
 * when no command is offered.
 */
export function initialIssueCommandSelection(): SeatSelection {
  // Nothing is chosen yet, so no unit is picked and none is lit.
  return {
    kind: 'issueCommand',
    command: undefined,
    selected: [],
    lineStart: undefined,
    legalUnitCoordinates: [],
  };
}
