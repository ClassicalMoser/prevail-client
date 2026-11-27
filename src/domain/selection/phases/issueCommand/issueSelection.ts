import type { SeatSelection } from '../../core/types/seatSelection';

/** The seat's draft while it issues its orders. */
type IssueSelection = Extract<SeatSelection, { kind: 'issueCommands' }>;

export type { IssueSelection };
