// TODO(composition): this module is a player-facing label (a screen-reader
// name) and a board-cell projection input; `@labels` exists for the first and
// the `@board` README claims the second. What would settle it: decide whether
// `@labels` or `@board` owns cell naming and move it, with `boardCellView`.
import type {
  PlayerSide,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';
import { commandersClusterLabel } from './commandersClusterLabel';
import { unitFacingLabel } from './unitFacingLabel';

/**
 * One occupant of a cell as the screen reader needs it. Written by
 * `boardSpaceToCellView` and `markCommandedBoardCells`, read here only.
 */
interface BoardCellNameUnit {
  /** The unit named as the board names it, side and type (`White Velites`). */
  label: string;
  /** The way the unit faces (§2.3.1); the name says it in words. */
  facing: UnitFacing;
  /**
   * Set when this unit was issued a command this round.
   * The words are the command (`Move 2 units`), not an enum key.
   */
  commandLabel?: string;
}

/**
 * What a cell's name is built from. Callers: `boardSpaceToCellView` for a
 * committed board, `markCommandedBoardCells` and the play-board projection
 * when a highlight or facing picker changes what the cell is for.
 */
interface BoardCellAccessibleNameArgs {
  /** The cell's address as the board keys it, with its hyphen. */
  coordinate: string;
  /** Who stands in the cell: none, one, or an engaged pair (§2.2.1). */
  units: readonly BoardCellNameUnit[];
  /** Sides whose commander shares the cell; commanders take no space (§2.2.2). */
  commanders?: readonly PlayerSide[];
  /** What the cell is for right now in the player's selection, if anything. */
  highlight?: 'legal' | 'selected' | 'exposed' | 'preview' | 'none';
  /** The cell is where the player is choosing a facing, so it says so. */
  facingPicker?: boolean;
}

/** Player-facing board coordinate: letter and number, no hyphen. */
function boardCoordinateLabel(coordinate: string): string {
  // The listener hears "C4", not "C hyphen 4".
  const label = coordinate.replaceAll('-', '');

  // The caller gets the coordinate as the player reads it on the board.
  return label;
}

/**
 * The words for a cell's selection state, or `undefined` when the cell is
 * plain. Only `boardCellAccessibleName` calls it.
 */
function highlightPhrase(
  highlight: 'legal' | 'selected' | 'exposed' | 'preview' | 'none' | undefined,
): string | undefined {
  // A legal cell tells the player it is somewhere the selection may go.
  if (highlight === 'legal') {
    return 'legal move';
  }

  // The cell the player has picked says so, since colour alone is not heard.
  if (highlight === 'selected') {
    return 'selected';
  }

  // An exposed unit has no place in the support check, and routs without one.
  if (highlight === 'exposed') {
    return 'unsupported';
  }

  // A previewed cell is one a ranged attack could reach.
  if (highlight === 'preview') {
    return 'in range';
  }

  // A plain cell adds nothing to its name.
  return undefined;
}

/**
 * Accessible name for a board cell.
 * Shape: "C4, Velites facing north, legal move" — coordinate, occupants, state.
 *
 * Total: an empty cell is named by its coordinate alone.
 */
function boardCellAccessibleName(args: BoardCellAccessibleNameArgs): string {
  // The name opens with the coordinate so the listener knows where they are.
  const parts: string[] = [boardCoordinateLabel(args.coordinate)];

  // Occupants come next: who stands here and which way it faces, because
  // facing decides what a unit can reach (§2.3).
  if (args.units.length > 0) {
    const unitParts = args.units.map((unit) => {
      const facing = unitFacingLabel(unit.facing);
      const placed = `${unit.label} facing ${facing}`;
      if (unit.commandLabel === undefined) {
        // An uncommanded unit is named by place and facing alone.
        return placed;
      }
      // The command words follow the unit so a listener hears who was ordered.
      const commanded = `${placed}, commanded to ${unit.commandLabel}`;
      return commanded;
    });
    // An engaged pair shares one cell (§2.2.1), so both are named, joined.
    parts.push(unitParts.join(' and '));
  }

  // A commander standing with the units is named after them (§2.2.2).
  if (args.commanders !== undefined && args.commanders.length > 0) {
    parts.push(commandersClusterLabel(args.commanders));
  }

  // The state comes last. A facing picker outranks a highlight because the
  // cell's job at that moment is to take a facing, whatever else it is.
  if (args.facingPicker === true) {
    parts.push('choose facing');
  } else {
    const highlight = highlightPhrase(args.highlight);
    if (highlight !== undefined) {
      parts.push(highlight);
    }
  }

  // The caller gets one phrase for the cell's aria name.
  const name = parts.join(', ');
  return name;
}

export { boardCoordinateLabel, boardCellAccessibleName };
