import { unitFacings } from '@classicalmoser/prevail-rules/domain';
import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '@selection/core/types/seatSelection';
import type { HighlightDraft } from '@selection/core/highlightDraft';

/**
 * Lights the deployment cells. While units remain to place, every cell in the
 * zone is legal, placed cells show as picked, and the empty ones offer facing
 * arrows once a unit is selected. After all are placed, the zone's cells light
 * for the commander. Called by `computeHighlights`.
 */
export function applySetupHighlights(
  draft: HighlightDraft,
  options: Extract<LegalPlayerChoiceOptions, { choiceType: 'setupUnits' }>,
  selection: SeatSelection,
): void {
  const { cells, facingPickerCells, facingPickerFacings } = draft;

  // Every unit is down: the commander goes on any cell of the zone (§3.5.3),
  // so all of them light and no arrows are offered.
  if (selection.kind === 'setup' && selection.awaitingCommander) {
    for (const coordinate of options.setupUnits.coordinates) {
      cells[coordinate] = 'legal';
    }
    return;
  }

  // Cells already holding a staged unit show as picked, so the player sees
  // where the army stands and can click one to lift the unit again.
  const placed = new Set(
    selection.kind === 'setup'
      ? selection.placements.map((p) => p.placement.coordinate)
      : [],
  );
  // A unit may deploy facing any direction (§3.5.1), so a free cell offers all
  // eight arrows once there is a unit to place.
  for (const coordinate of options.setupUnits.coordinates) {
    if (placed.has(coordinate)) {
      cells[coordinate] = 'selected';
    } else {
      cells[coordinate] = 'legal';
      if (selection.kind === 'setup' && selection.selectedUnit !== undefined) {
        facingPickerCells.add(coordinate);
        facingPickerFacings[coordinate] = unitFacings;
      }
    }
  }
}
