import type { Coordinate } from '@classicalmoser/prevail-rules/domain';
import type { MovePlayback } from './movePlayback';

/** The two fields that name a unit on a cell: a side holds one of each type. */
interface NamedUnit {
  /** The owner's side, as a string so the helper serves home and play cells alike. */
  playerSide: string;
  /** The unit type's id, which with the side names a unit on its cell. */
  unitTypeId: string;
}

/** The cell without one commander of the side. */
function removeOne<Cell extends { commanders: string[] }>(
  cell: Cell,
  side: string,
): Cell {
  const at = cell.commanders.indexOf(side);

  // This side's commander is not here, so the cell stands as it is.
  if (at === -1) {
    return cell;
  }

  // Only one marker goes: another of the same side is not expected, but
  // removing one keeps the rest of the cell untouched.
  const commanders = cell.commanders.filter((_, index) => index !== at);
  // The caller gets the cell without the commander that is travelling.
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
  // The finished move is already in the state, so the token rests on the last frame.
  const last = playback?.frames.at(-1);

  // No move is being replayed: the board is drawn as the state holds it.
  if (playback === undefined || last === undefined) {
    return cells;
  }
  const resting: Coordinate = last.coordinate;
  const cell = cells[resting];

  // The destination is not among the painted cells, so nothing could show twice.
  if (cell === undefined) {
    return cells;
  }

  // A unit is told by side and type, since a space holds one unit of a side
  // (§2.2.1); a commander is told by side alone and takes no room (§2.2.2).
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
  // The caller gets the cells with the travelling token missing from its
  // destination, so it appears once, in motion.
  return hidden;
}

export { hideAnimatedUnit };
