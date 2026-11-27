import type {
  Coordinate,
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import type { IssueSelection } from './issueSelection';
import { linesWithEnd, otherEnd } from './lineEnds';
import { openLines } from './openOrders';

/**
 * Choose the second end of a line. The two ends name the line (§4.3.5), and
 * the rules' line holds every unit of it in rank order; it joins the lines
 * picked so far, and the next click starts another. Clicking an end that
 * names no open line leaves the draft as it was.
 */
export function pickLineEnd(args: {
  coordinate: Coordinate;
  player: PlayerSide;
  issueSelection: IssueSelection;
  state: GameState;
}): IssueSelection {
  const { coordinate, player, issueSelection, state } = args;
  const lineStart = issueSelection.lineStart;

  // The second end needs a first; `handleIssueCommandCellClick` only calls
  // this once one is chosen, so this is the same draft back.
  if (lineStart === undefined) {
    return issueSelection;
  }

  // Only the lines still open, with the first end at one end, can be
  // completed (§4.3.5).
  const { next } = openLines(issueSelection, player, state);
  const line = linesWithEnd(next, lineStart).find(
    (candidate) =>
      otherEnd(candidate, lineStart).placement.coordinate === coordinate,
  );
  if (line === undefined) {
    // The click names no legal second end; the draft stays.
    return issueSelection;
  }

  // The whole line joins the lines picked, and no line is half picked.
  return {
    ...issueSelection,
    lines: [...issueSelection.lines, line.units],
    lineStart: undefined,
  };
}
