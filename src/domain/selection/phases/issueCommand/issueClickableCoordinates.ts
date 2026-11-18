import {
  getLegalLines,
  getLegalUnitsForIssueCommand,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  GameState,
  LegalPlayerChoiceOptionsFor,
} from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '../../core/types/seatSelection';
import { lineEndCoordinates, linesWithEnd, otherEnd } from './lineEnds';

/**
 * The cells the next click of an order may pick, asked of the rules each time
 * rather than stored in the draft (§4.3.2, §4.3.5). With no command chosen,
 * none. A units order: every unit the command may take. A line: the ends of
 * every legal line, then, once a start is picked, the far ends of the lines
 * through it. Read by `applyIssueCommandHighlights` and, through
 * `clickableUnitCoordinates`, the rail's hint.
 *
 * @param options - The issue-command choice the seat owes
 * @param selection - The seat's draft of the order
 * @param state - The game
 * @returns The cells to light as legal; empty when no unit may take the command
 */
function issueClickableCoordinates(
  options: LegalPlayerChoiceOptionsFor<'issueCommand'>,
  selection: Extract<SeatSelection, { kind: 'issueCommand' }>,
  state: GameState,
): Coordinate[] {
  const { command, lineStart } = selection;

  // No command is chosen, so nothing on the board can be picked yet.
  if (command === undefined) {
    return [];
  }
  const player = options.issueCommands.player;

  // A units order may take any unit the command can reach.
  if (command.size === 'units') {
    const units = getLegalUnitsForIssueCommand(command, player, state);
    return units.map((unit) => unit.placement.coordinate);
  }
  const lines = getLegalLines(command, player, state);

  // A line not yet started may begin at the end of any legal line.
  if (lineStart === undefined) {
    return lineEndCoordinates(lines);
  }

  // A started line may end at the far end of any line through its start; the
  // start itself is a line of one (§4.3.5).
  const open = linesWithEnd(lines, lineStart);
  return open.map((line) => otherEnd(line, lineStart).placement.coordinate);
}

export { issueClickableCoordinates };
