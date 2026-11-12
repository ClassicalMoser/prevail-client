import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import { facingsForCoordinate } from '@application/play/selection/core';
import type { HighlightDraft } from '@application/play/selection/core/highlightDraft';

/**
 * The unit was already named; its legal endings carry facing arrows (the
 * arrows are the choice, not cell chrome).
 */
export function applyMoveUnitHighlights(
  draft: HighlightDraft,
  options: Extract<LegalPlayerChoiceOptions, { choiceType: 'moveUnit' }>,
): void {
  const { cells, facingPickerCells, facingPickerFacings } = draft;
  if (options.movingUnit !== null) {
    cells[options.movingUnit.placement.coordinate] = 'selected';
  }
  const destinations = options.moves.map((move) => move.placement);
  for (const { coordinate } of destinations) {
    facingPickerCells.add(coordinate);
    facingPickerFacings[coordinate] = facingsForCoordinate(
      destinations,
      coordinate,
    );
  }
}
