import type { Coordinate } from '@classicalmoser/prevail-rules/domain';

/**
 * Destination cells to wash while a unit is inspected and not the one being moved.
 * The selected unit already shows facing arrows, so it is not previewed.
 * Read by `boardCellsMemo`, which hands the answer to `paintBoardCells`
 * so the cells wash while the player hovers a unit to see where it could go.
 */
function movePreviewCoordinates(args: {
  hoveredCoordinate: Coordinate | undefined;
  selectedCoordinate: Coordinate | undefined;
  destinations: readonly Coordinate[];
}): readonly Coordinate[] {
  // Nothing is hovered, so no range is shown.
  if (args.hoveredCoordinate === undefined) {
    return [];
  }

  // The unit being moved shows its facing arrows and needs no wash on top.
  if (args.hoveredCoordinate === args.selectedCoordinate) {
    return [];
  }

  // The caller gets a copy of the hovered unit's destinations to wash.
  const coordinates = [...args.destinations];
  return coordinates;
}

export { movePreviewCoordinates };
