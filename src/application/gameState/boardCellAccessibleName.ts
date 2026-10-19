import type {
  PlayerSide,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';
import { commandersClusterLabel } from './commandersClusterLabel';
import { unitFacingLabel } from './unitFacingLabel';

interface BoardCellAccessibleNameArgs {
  coordinate: string;
  units: readonly { label: string; facing: UnitFacing }[];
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
      const part = `${unit.label} facing ${facing}`;
      return part;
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
