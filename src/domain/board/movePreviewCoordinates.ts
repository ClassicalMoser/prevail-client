/**
 * Destination cells to wash while a unit is inspected and not the one being moved.
 * The selected unit already shows facing arrows, so it is not previewed.
 */
function movePreviewCoordinates(args: {
  hoveredCoordinate: string | undefined;
  selectedCoordinate: string | undefined;
  destinations: readonly string[];
}): readonly string[] {
  if (args.hoveredCoordinate === undefined) {
    return [];
  }
  if (args.hoveredCoordinate === args.selectedCoordinate) {
    return [];
  }
  const coordinates = [...args.destinations];
  return coordinates;
}

export { movePreviewCoordinates };
