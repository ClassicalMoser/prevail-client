import type {
  Command,
  Coordinate,
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import type { CellClickResult } from '@selection/core/types/cellClickResult';
import type { SeatSelection } from '@selection/core/types/seatSelection';
import { pickLineEnd } from './pickLineEnd';
import { pickLineStart } from './pickLineStart';

type IssueSelection = Extract<SeatSelection, { kind: 'issueCommand' }>;

/**
 * A click on a board cell for a lines order (§4.3.3). A line is named by its
 * two ends (§4.3.5), so the first click picks an end and every click after
 * picks the other end. Called by `handleIssueCommandCellClick`.
 */
export function clickIssueLines(args: {
  coordinate: Coordinate;
  command: Command;
  player: PlayerSide;
  issueSelection: IssueSelection;
  state: GameState;
}): CellClickResult {
  // With no end chosen yet the click is the first end; otherwise it is the
  // other end.
  if (args.issueSelection.lineStart === undefined) {
    return pickLineStart(args);
  }

  // A click after the line is complete picks a different second end for the
  // same first end; Undo is the way to choose a different first.
  return pickLineEnd(args);
}
