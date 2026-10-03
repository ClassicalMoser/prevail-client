import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import { facingsForCoordinate } from '@application/play/selection/core';
import type { SeatSelection } from '@application/play/selection/core/types';
import type { HighlightDraft } from '@application/play/selection/core/highlightDraft';

/**
 * Unit move highlights: selected unit only.
 * Legal destinations show facing arrows (not cell chrome) — the arrows are the choice.
 */
export function applyMoveUnitHighlights(
  draft: HighlightDraft,
  options: Extract<LegalPlayerChoiceOptions, { choiceType: 'moveUnit' }>,
  selection: SeatSelection,
): void {
  const { cells, facingPickerCells, facingPickerFacings } = draft;
  if (selection.kind === 'moveUnit' && selection.unit !== undefined) {
    cells[selection.unit.placement.coordinate] = 'selected';
    const seen = new Set<string>();
    for (const destination of selection.destinations) {
      const coordinate = destination.coordinate;
      if (!seen.has(coordinate)) {
        seen.add(coordinate);
        facingPickerCells.add(coordinate);
        facingPickerFacings[coordinate] = facingsForCoordinate(
          selection.destinations,
          coordinate,
        );
      }
    }
    return;
  }
  for (const unit of options.moveUnits.units) {
    cells[unit.placement.coordinate] = 'legal';
  }
}
