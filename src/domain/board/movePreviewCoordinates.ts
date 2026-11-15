/**
 * Destination cells to wash while a unit is inspected and not the one being moved.
 * The selected unit already shows facing arrows, so it is not previewed.
 * Read by `boardCellsMemo`, which hands the answer to `projectPlayBoardCells`
 * so the cells wash while the player hovers a unit to see where it could go.
 */
function movePreviewCoordinates(args: {
  hoveredCoordinate: string | undefined;
  selectedCoordinate: string | undefined;
  destinations: readonly string[];
}): readonly string[] {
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
