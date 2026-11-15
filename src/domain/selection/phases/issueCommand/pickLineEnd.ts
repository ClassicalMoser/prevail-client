import {
  findLegalLine,
  getLegalLines,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Command,
  Coordinate,
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import type { CellClickResult } from '@selection/core/types/cellClickResult';
import type { SeatSelection } from '@selection/core/types/seatSelection';
import { linesWithEnd, otherEnd } from './lineEnds';

type IssueSelection = Extract<SeatSelection, { kind: 'issueCommand' }>;

/**
 * Choose the second end of a line. The two ends name the line, and the rules
 * give back the legal line they name with every unit of it in rank order.
 * Clicking an end that names no legal line leaves the draft as it was.
 */
export function pickLineEnd(args: {
  coordinate: Coordinate;
  command: Command;
  player: PlayerSide;
  issueSelection: IssueSelection;
  state: GameState;
}): CellClickResult {
  const { coordinate, command, player, issueSelection, state } = args;
  const lineStart = issueSelection.lineStart;

  // The second end needs a first; `clickIssueLines` only calls this once one is
  // chosen, so this is the same draft back.
  if (lineStart === undefined) {
    return { selection: issueSelection };
  }

  // Only the lines the rules list for this order, starting at the first end,
  // can be completed (§4.3.5).
  const lines = getLegalLines(command, player, state);
  const open = linesWithEnd(lines, lineStart);

  // The click must land on the other end of one of those lines.
  const second = open
    .map((line) => otherEnd(line, lineStart))
    .find((end) => end.placement.coordinate === coordinate);
  if (second === undefined) {
    // The click names no legal second end; the draft stays.
    return { selection: issueSelection };
  }

  // The two ends name the line; the rules give back every unit between them
  // (§4.3.5).
  const line = findLegalLine(lines, [lineStart.unit, second.unit]);
  if (line === undefined) {
    // The two ends do not make a legal line; the draft stays.
    return { selection: issueSelection };
  }

  // The draft with the whole line picked, and the other possible second ends
  // still lit so the player can switch.
  return {
    selection: {
      ...issueSelection,
      selected: line.units,
      legalUnitCoordinates: open.map(
        (candidate) => otherEnd(candidate, lineStart).placement.coordinate,
      ),
    },
  };
}
