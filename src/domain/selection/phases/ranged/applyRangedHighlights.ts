import type { SeatSelection } from '@selection/core/types/seatSelection';
import type { HighlightDraft } from '@selection/core/highlightDraft';

export function applyRangedHighlights(
  draft: HighlightDraft,
  selection: SeatSelection,
): void {
  if (selection.kind !== 'performRangedAttack') {
    return;
  }
  const { cells } = draft;
  for (const coordinate of selection.legalUnitCoordinates) {
    cells[coordinate] = 'legal';
  }
  if (selection.attacker !== undefined) {
    cells[selection.attacker.placement.coordinate] = 'selected';
  }
  if (selection.target !== undefined) {
    cells[selection.target.placement.coordinate] = 'selected';
  }
  for (const supporter of selection.supporters) {
    cells[supporter.placement.coordinate] = 'selected';
  }
}
