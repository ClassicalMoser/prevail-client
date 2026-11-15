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
  // The rules list every legal line for this order (§4.3.5); a first end must
  // be an end of one.
  const lines = getLegalLines(command, player, state);
  const start = lines
    .flatMap((line) => line.ends)
    .find((end) => end.placement.coordinate === coordinate);
  if (start === undefined) {
    // The cell is no end of a legal line; the draft stays.
    return { selection: issueSelection };
  }

  // Lines that can still be completed from this end; their other ends are the
  // cells to light next.
  const open = linesWithEnd(lines, start);

  // The draft with the first end chosen, no units picked yet, and the possible
  // second ends lit.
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
