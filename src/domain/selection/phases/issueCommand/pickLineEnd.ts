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
  if (lineStart === undefined) {
    return { selection: issueSelection };
  }
  const lines = getLegalLines(command, player, state);
  const open = linesWithEnd(lines, lineStart);
  const second = open
    .map((line) => otherEnd(line, lineStart))
    .find((end) => end.placement.coordinate === coordinate);
  if (second === undefined) {
    return { selection: issueSelection };
  }
  const line = findLegalLine(lines, [lineStart.unit, second.unit]);
  if (line === undefined) {
    return { selection: issueSelection };
  }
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
