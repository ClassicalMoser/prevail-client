import type { Coordinate } from '@classicalmoser/prevail-rules/domain';
import type { MovePlayback } from './movePlayback';

/** The two fields that name a unit on a cell: a side holds one of each type. */
interface NamedUnit {
  playerSide: string;
  unitTypeId: string;
}

/** The cell without one commander of the side. */
function removeOne<Cell extends { commanders: string[] }>(
  cell: Cell,
  side: string,
): Cell {
  const at = cell.commanders.indexOf(side);
  if (at === -1) {
    return cell;
  }
  const commanders = cell.commanders.filter((_, index) => index !== at);
  return { ...cell, commanders };
}

/**
 * The cells with the travelling token lifted off its resting cell.
 * The state already holds the finished move, so while the token travels it
 * would show twice: once moving and once at its destination. A space holds at
 * most one unit of a side, so side and unit type name a unit; a commander is
 * named by its side. With no playback the cells come back as they are.
 *
 * @param cells - The painted cells, play or watch
 * @param playback - The move being replayed, if any
 * @returns The cells to draw
 */
function hideAnimatedUnit<
  Unit extends NamedUnit,
  Cell extends { units: Unit[]; commanders: string[] },
>(
  cells: Readonly<Partial<Record<string, Cell>>>,
  playback: MovePlayback | undefined,
): Readonly<Partial<Record<string, Cell>>> {
  const last = playback?.frames.at(-1);
  if (playback === undefined || last === undefined) {
    return cells;
  }
  const resting: Coordinate = last.coordinate;
  const cell = cells[resting];
  if (cell === undefined) {
    return cells;
  }
  const { token } = playback;
  const lifted =
    token.kind === 'unit'
      ? {
          ...cell,
          units: cell.units.filter(
            (unit) =>
              !(
                unit.playerSide === token.unit.playerSide &&
                unit.unitTypeId === token.unit.unitTypeId
              ),
          ),
        }
      : removeOne(cell, token.side);
  const hidden = { ...cells, [resting]: lifted };
  return hidden;
}

export { hideAnimatedUnit };
