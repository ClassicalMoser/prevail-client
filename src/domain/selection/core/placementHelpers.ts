import type {
  Coordinate,
  UnitFacing,
  UnitPlacement,
} from '@classicalmoser/prevail-rules/domain';

/**
 * The facings the rules listed for a cell, each once and in listed order. Empty
 * when the cell is not a destination. Called by `applyMoveUnitHighlights` so a
 * cell's arrows are the endings the rules allow there.
 */
function facingsForCoordinate(
  destinations: UnitPlacement[],
  coordinate: Coordinate,
): UnitFacing[] {
  const seen = new Set<UnitFacing>();
  const facings: UnitFacing[] = [];
  // Several moves can end on one placement by different paths; the player
  // sees one arrow per facing, not one per path.
  for (const destination of destinations) {
    if (
      destination.coordinate === coordinate &&
      !seen.has(destination.facing)
    ) {
      seen.add(destination.facing);
      facings.push(destination.facing);
    }
  }
  // The arrows to draw on this cell.
  return facings;
}

export { facingsForCoordinate };
