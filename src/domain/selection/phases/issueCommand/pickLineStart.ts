import { getLegalLines } from '@classicalmoser/prevail-rules/domain';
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
 * Choose the first end of a line. The legal second ends are the other ends of
 * the lines the rules list for this order; a unit may be its own second end
 * when it makes a line of one.
 */
export function pickLineStart(args: {
  coordinate: Coordinate;
  command: Command;
  player: PlayerSide;
  issueSelection: IssueSelection;
  state: GameState;
}): CellClickResult {
  const { coordinate, command, player, issueSelection, state } = args;
  const lines = getLegalLines(command, player, state);
  const start = lines
    .flatMap((line) => line.ends)
    .find((end) => end.placement.coordinate === coordinate);
  if (start === undefined) {
    return { selection: issueSelection };
  }
  const open = linesWithEnd(lines, start);
  return {
    selection: {
      ...issueSelection,
      lineStart: start,
      selected: [],
      legalUnitCoordinates: open.map(
        (line) => otherEnd(line, start).placement.coordinate,
      ),
    },
  };
}
