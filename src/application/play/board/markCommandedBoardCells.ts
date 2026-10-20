import { boardCellAccessibleName } from '@application/gameState';
import type { BoardUnitView } from '@application/gameState';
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
import { unitKey } from '../selection';
import type { CellHighlight } from '../selection';

/**
 * A painted cell the command mark can read.
 * Home cells have no highlight. Play cells do. Both already have an accessible name.
 */
interface CommandMarkCell {
  units: readonly BoardUnitView[];
  commanders: readonly PlayerSide[];
  accessibleName: string;
  highlight?: CellHighlight | 'preview' | 'none';
  facingPicker?: boolean;
}

/**
 * Occupants in the same order `boardSpaceToCellView` pushes chips.
 * A single unit is one. An engaged pair is primary, then secondary.
 * An empty space is none. Staged setup chips are not in this list.
 */
function occupantsOf(presence: UnitPresence): UnitInstance[] {
  if (hasSingleUnit(presence)) {
    const units = [presence.unit];
    return units;
  }
  if (hasEngagedUnits(presence)) {
    const units = [presence.primaryUnit, presence.secondaryUnit];
    return units;
  }
  const none: UnitInstance[] = [];
  return none;
}

function markedName(
  coordinate: string,
  cell: CommandMarkCell,
  units: readonly {
    label: string;
    facing: UnitFacing;
    commandLabel?: string;
  }[],
): string {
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
  if (board === undefined || commands.size === 0) {
    return cells;
  }

  const spaces = new Map(Object.entries(board.board));
  const marked: Partial<Record<string, T>> = {};
  for (const [coordinate, cell] of Object.entries(cells)) {
    if (cell === undefined) {
      continue;
    }
    const space = spaces.get(coordinate);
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
    if (!anyCommanded) {
      marked[coordinate] = cell;
      continue;
    }
    const accessibleName = markedName(coordinate, cell, nameUnits);
    const next: T = {
      ...cell,
      units,
      accessibleName,
    };
    marked[coordinate] = next;
  }

  const projected: Readonly<Partial<Record<string, T>>> = marked;
  return projected;
}

export { markCommandedBoardCells };
