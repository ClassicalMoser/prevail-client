import type {
  Coordinate,
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import type { IssueSelection } from './issueSelection';
import { openLines } from './openOrders';

/**
 * Choose the first end of a line. The legal second ends are the other ends of
 * the lines the rules still offer; a unit may be its own second end when it
 * makes a line of one.
 */
export function pickLineStart(args: {
  coordinate: Coordinate;
  player: PlayerSide;
  issueSelection: IssueSelection;
  state: GameState;
}): IssueSelection {
  const { coordinate, player, issueSelection, state } = args;
  // The rules offer the lines this command may still take beside the lines
  // already picked (§4.3.3, §4.3.5); a first end must be an end of one.
  const { next } = openLines(issueSelection, player, state);
  const start = next
    .flatMap((line) => line.ends)
    .find((end) => end.placement.coordinate === coordinate);
  if (start === undefined) {
    // The cell is no end of a line still open; the draft stays.
    return issueSelection;
  }

  // The draft with the first end chosen; the possible second ends are lit
  // from it (`issueClickableCoordinates`).
  return {
    ...issueSelection,
    lineStart: start,
  };
}
