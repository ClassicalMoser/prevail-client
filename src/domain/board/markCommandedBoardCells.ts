import { boardCellAccessibleName, unitKey } from '@gameState';
import type { BoardUnitView } from '@gameState';
import type {
  PlayerSide,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';
import type { CellHighlight } from '@selection';

/**
 * A painted cell the command mark can read.
 * Home cells have no highlight. Play cells do. Both already have an accessible name.
 */
interface CommandMarkCell {
  /** The unit chips, each carrying its unit. */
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
  commands: ReadonlyMap<string, string>,
): Readonly<Partial<Record<string, T>>> {
  // Nobody ordered yet: there is nothing to mark, so the cells come back as
  // they are.
  if (commands.size === 0) {
    return cells;
  }

  const marked: Partial<Record<string, T>> = {};
  for (const [coordinate, cell] of Object.entries(cells)) {
    if (cell === undefined) {
      continue;
    }
    let anyCommanded = false;
    const nameUnits: {
      label: string;
      facing: UnitFacing;
      commandLabel?: string;
    }[] = [];

    // Each chip carries its unit, so the order is looked up by the unit
    // itself. A staged setup unit has been issued nothing.
    const units = cell.units.map((chip) => {
      const commandLabel = commands.get(unitKey(chip.unit));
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
