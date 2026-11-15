import type {
  Coordinate,
  UnitFacing,
  UnitPlacement,
} from '@classicalmoser/prevail-rules/domain';

/**
 * The first legal placement the rules listed on a cell, or `undefined` when the
 * cell has none. A `find*`: absence is an ordinary answer.
 */
// TODO(composition): unused outside this layer's barrel (`core/index.ts`); no module calls it. Settle by deleting it.
function placementForCoordinate(
  destinations: UnitPlacement[],
  coordinate: Coordinate,
): UnitPlacement | undefined {
  // The first listed placement on the clicked cell, if the rules listed one
  // there.
  return destinations.find((d) => d.coordinate === coordinate);
}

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

/**
 * The first legal placement on a cell with a given facing, or `undefined`. A
 * `find*`: absence is an ordinary answer.
 */
// TODO(composition): unused outside this layer's barrel (`core/index.ts`); no module calls it. Settle by deleting it.
function placementForCoordinateAndFacing(
  destinations: UnitPlacement[],
  coordinate: Coordinate,
  facing: UnitFacing,
): UnitPlacement | undefined {
  // A chosen arrow names a placement only if the rules listed that cell with
  // that facing.
  return destinations.find(
    (d) => d.coordinate === coordinate && d.facing === facing,
  );
}

export {
  placementForCoordinate,
  facingsForCoordinate,
  placementForCoordinateAndFacing,
};
