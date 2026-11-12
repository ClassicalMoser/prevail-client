import type {
  PlayerSide,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';
import { commandersClusterLabel } from './commandersClusterLabel';
import { unitFacingLabel } from './unitFacingLabel';

interface BoardCellNameUnit {
  label: string;
  facing: UnitFacing;
  /**
   * Set when this unit was issued a command this round.
   * The words are the command (`Move 2 units`), not an enum key.
   */
  commandLabel?: string;
}

interface BoardCellAccessibleNameArgs {
  coordinate: string;
  units: readonly BoardCellNameUnit[];
  commanders?: readonly PlayerSide[];
  highlight?: 'legal' | 'selected' | 'preview' | 'none';
  facingPicker?: boolean;
}

/** Player-facing board coordinate: letter and number, no hyphen. */
function boardCoordinateLabel(coordinate: string): string {
  const label = coordinate.replaceAll('-', '');
  return label;
}

function highlightPhrase(
  highlight: 'legal' | 'selected' | 'preview' | 'none' | undefined,
): string | undefined {
  if (highlight === 'legal') {
    return 'legal move';
  }
  if (highlight === 'selected') {
    return 'selected';
  }
  if (highlight === 'preview') {
    return 'in range';
  }
  return undefined;
}

/**
 * Accessible name for a board cell.
 * Shape: "C4, Velites facing north, legal move" — coordinate, occupants, state.
 */
function boardCellAccessibleName(args: BoardCellAccessibleNameArgs): string {
  const parts: string[] = [boardCoordinateLabel(args.coordinate)];

  if (args.units.length > 0) {
    const unitParts = args.units.map((unit) => {
      const facing = unitFacingLabel(unit.facing);
      const placed = `${unit.label} facing ${facing}`;
      if (unit.commandLabel === undefined) {
        return placed;
      }
      // The command words follow the unit so a listener hears who was ordered.
      const commanded = `${placed}, commanded to ${unit.commandLabel}`;
      return commanded;
    });
    parts.push(unitParts.join(' and '));
  }

  if (args.commanders !== undefined && args.commanders.length > 0) {
    parts.push(commandersClusterLabel(args.commanders));
  }

  if (args.facingPicker === true) {
    parts.push('choose facing');
  } else {
    const highlight = highlightPhrase(args.highlight);
    if (highlight !== undefined) {
      parts.push(highlight);
    }
  }

  const name = parts.join(', ');
  return name;
}

export { boardCoordinateLabel, boardCellAccessibleName };
