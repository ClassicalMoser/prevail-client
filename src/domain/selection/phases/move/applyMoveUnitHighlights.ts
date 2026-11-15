import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import { facingsForCoordinate } from '@selection/core/placementHelpers';
import type { HighlightDraft } from '@selection/core/highlightDraft';

/**
 * The unit was already named; its legal endings carry facing arrows (the
 * arrows are the choice, not cell chrome).
 */
export function applyMoveUnitHighlights(
  draft: HighlightDraft,
  options: Extract<LegalPlayerChoiceOptions, { choiceType: 'moveUnit' }>,
): void {
  const { cells, facingPickerCells, facingPickerFacings } = draft;
  // The unit being moved shows as picked, so the player sees which piece the
  // arrows belong to.
  if (options.movingUnit !== null) {
    cells[options.movingUnit.placement.coordinate] = 'selected';
  }
  // A move ends on a cell and a facing (§5.3), so the destinations are
  // placements.
  const destinations = options.moves.map((move) => move.placement);

  // Each ending cell offers only the facings the rules list for it; the arrow
  // chosen is the move.
  for (const { coordinate } of destinations) {
    facingPickerCells.add(coordinate);
    facingPickerFacings[coordinate] = facingsForCoordinate(
      destinations,
      coordinate,
    );
  }
}
