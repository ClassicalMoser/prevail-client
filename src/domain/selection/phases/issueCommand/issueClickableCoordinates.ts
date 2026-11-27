import { findPositionOfUnit } from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  GameState,
  LegalPlayerChoiceOptionsFor,
} from '@classicalmoser/prevail-rules/domain';
import type { IssueSelection } from './issueSelection';
import { lineEndCoordinates, linesWithEnd, otherEnd } from './lineEnds';
import { openLines, openUnits } from './openOrders';

/**
 * The cells the next click of the orders may pick, asked of the rules each
 * time rather than stored in the draft (§4.3.2, §4.3.5). A units command:
 * every unit it may still take. A lines command: the ends of every line still
 * open, then, once a start is picked, the far ends of the open lines through
 * it. Read by `applyIssueCommandHighlights` and, through
 * `clickableUnitCoordinates`, the rail's hint.
 *
 * @param options - The issue-commands choice the seat owes
 * @param selection - The seat's draft of the orders
 * @param state - The game
 * @returns The cells to light as legal; empty when nothing more may be picked
 */
function issueClickableCoordinates(
  options: LegalPlayerChoiceOptionsFor<'issueCommands'>,
  selection: IssueSelection,
  state: GameState,
): Coordinate[] {
  const { command, lineStart } = selection;
  const player = options.issueCommands.player;

  // A units command may take any unit the rules still offer.
  if (command.size === 'units') {
    const { next } = openUnits(selection, player, state);
    return next.flatMap((unit) => {
      // An offered unit stands on the board, so it has a cell to light.
      const placement = findPositionOfUnit(state, unit);
      return placement === undefined ? [] : [placement.coordinate];
    });
  }
  const { next } = openLines(selection, player, state);

  // A line not yet started may begin at the end of any open line.
  if (lineStart === undefined) {
    return lineEndCoordinates(next);
  }

  // A started line may end at the far end of any open line through its
  // start; the start itself is a line of one (§4.3.5).
  const through = linesWithEnd(next, lineStart);
  return through.map((line) => otherEnd(line, lineStart).placement.coordinate);
}

export { issueClickableCoordinates };
