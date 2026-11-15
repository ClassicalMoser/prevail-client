import { boardCellAccessibleName, unitKey } from '@gameState';
import type { BoardUnitView } from '@gameState';
import {
  hasEngagedUnits,
  hasSingleUnit,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Board,
  PlayerSide,
  UnitFacing,
  UnitInstance,
  UnitPresence,
} from '@classicalmoser/prevail-rules/domain';
import type { CellHighlight } from '@selection';

/**
 * A painted cell the command mark can read.
 * Home cells have no highlight. Play cells do. Both already have an accessible name.
 */
interface CommandMarkCell {
  /** The unit chips, in the order `occupantsOf` lists occupants. */
  units: readonly BoardUnitView[];
  /** The commanders on the cell, for the cell's name. */
  commanders: readonly PlayerSide[];
  /** The cell's screen-reader name, which a commanded unit changes. */
  accessibleName: string;
  /** The highlight, if the cell has one; home cells have none. */
  highlight?: CellHighlight | 'preview' | 'none';
  /** Whether the facing picker is open, for the cell's name. */
  facingPicker?: boolean;
}

/**
 * Occupants in the same order `boardSpaceToCellView` pushes chips.
 * A single unit is one. An engaged pair is primary, then secondary.
 * An empty space is none. Staged setup chips are not in this list.
 */
// TODO(composition): this order is a contract with `boardSpaceToCellView` in @gameState, kept by a comment: the chip at index i is taken to be occupant i. Settle by having the projection carry each chip's unit key, so this pass need not re-read the board.
function occupantsOf(presence: UnitPresence): UnitInstance[] {
  // One unit stands alone in its space (§2.2.1).
  if (hasSingleUnit(presence)) {
    const units = [presence.unit];
    return units;
  }

  // An engagement holds the engaging unit and the defender (§6.1.3).
  if (hasEngagedUnits(presence)) {
    const units = [presence.primaryUnit, presence.secondaryUnit];
    return units;
  }

  // An empty space has no one to have been commanded.
  const none: UnitInstance[] = [];
  return none;
}

/**
 * The cell's screen-reader name rebuilt with the commands on its units, so a
 * player who cannot see the mark is told which unit was ordered.
 */
// TODO(composition): `projectPlayBoardCells` and `boardSpaceToCellView` already build this name once, and this builds it again from the same parts; the second build exists because commanded marks are applied after the cell is painted. Settle by passing the commands into the projection so the name is built once.
function markedName(
  coordinate: string,
  cell: CommandMarkCell,
  units: readonly {
    label: string;
    facing: UnitFacing;
    commandLabel?: string;
  }[],
): string {
  // The name says "none" by saying nothing, so an idle cell has no highlight word.
  const highlight =
    cell.highlight === undefined || cell.highlight === 'none'
      ? undefined
      : cell.highlight;
  const facingPicker = cell.facingPicker === true ? true : undefined;
  const name = boardCellAccessibleName({
    coordinate,
    units,
    commanders: cell.commanders,
    highlight,
    facingPicker,
  });
  // The caller gets the cell's usual name, with the command added on the unit ordered.
  return name;
}

/**
 * Paints `commanded` on chips whose unit was issued a command this round.
 * Cells with no such unit are returned as they were, including their name.
 * A commanded cell's name gains "commanded to …" on that unit only.
 * An engaged partner that was not ordered stays unmarked.
 */
function markCommandedBoardCells<T extends CommandMarkCell>(
  cells: Readonly<Partial<Record<string, T>>>,
  board: Board | undefined,
  commands: ReadonlyMap<string, string>,
): Readonly<Partial<Record<string, T>>> {
  // No board, or nobody ordered yet: there is nothing to mark, so the cells
  // come back as they are.
  if (board === undefined || commands.size === 0) {
    return cells;
  }

  // The board is read for occupants, since a chip carries no unit identity here.
  const spaces = new Map(Object.entries(board.board));
  const marked: Partial<Record<string, T>> = {};
  for (const [coordinate, cell] of Object.entries(cells)) {
    if (cell === undefined) {
      continue;
    }
    const space = spaces.get(coordinate);

    // A painted cell with no space behind it cannot have an ordered unit.
    // TODO(composition): the painted cells come from this board, so this should not happen; a silent pass-through hides a mismatch. Settle by whether it should throw.
    if (space === undefined) {
      marked[coordinate] = cell;
      continue;
    }
    const occupants = occupantsOf(space.unitPresence);
    let anyCommanded = false;
    const nameUnits: {
      label: string;
      facing: UnitFacing;
      commandLabel?: string;
    }[] = [];

    // Each chip is matched to its occupant to learn if that unit was ordered.
    // Staged setup chips have no occupant, so they are never marked.
    const units = cell.units.map((chip, index) => {
      const occupant = occupants[index];
      const commandLabel =
        occupant === undefined ? undefined : commands.get(unitKey(occupant));
      nameUnits.push({
        label: chip.label,
        facing: chip.facing,
        commandLabel,
      });
      if (commandLabel === undefined) {
        return chip;
      }
      anyCommanded = true;
      const next: BoardUnitView = {
        ...chip,
        commanded: true,
      };
      return next;
    });

    // No unit here was ordered: the cell keeps its original name and chips.
    if (!anyCommanded) {
      marked[coordinate] = cell;
      continue;
    }

    // The cell's name is rebuilt so the ordered unit is announced (§4.3.8: the
    // command's effects follow the ordered unit through Phase 4).
    const accessibleName = markedName(coordinate, cell, nameUnits);
    const next: T = {
      ...cell,
      units,
      accessibleName,
    };
    marked[coordinate] = next;
  }

  const projected: Readonly<Partial<Record<string, T>>> = marked;
  // The caller gets every cell, with the ordered units' chips marked commanded.
  return projected;
}

export { markCommandedBoardCells };
