import type { Coordinate } from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '../../core/types/seatSelection';
import type { HighlightDraft } from '../../core/highlightDraft';

/**
 * Lights the shot being aimed: the cells the next click may pick, then the
 * shooter, target and supporters already chosen. Called by `computeHighlights`.
 */
export function applyRangedHighlights(
  draft: HighlightDraft,
  selection: SeatSelection,
  clickable: readonly Coordinate[],
): void {
  // For the render before `seatSelectionSync` swaps in this choice's draft, the
  // old draft lights nothing here.
  if (selection.kind !== 'performRangedAttack') {
    return;
  }
  const { cells } = draft;

  // The legal targets, and once one is chosen the legal supporters beside them
  // (§4.3.11 steps 3 and 4).
  for (const coordinate of clickable) {
    cells[coordinate] = 'legal';
  }

  // The shooter shows as picked so the player sees whose shot this is.
  if (selection.shooter !== undefined) {
    cells[selection.shooter.placement.coordinate] = 'selected';
  }
  // The target shows as picked over its legal mark.
  if (selection.targetUnit !== undefined) {
    cells[selection.targetUnit.placement.coordinate] = 'selected';
  }
  // Each supporter named shows as picked; naming one spends its shot (§7.3.4).
  for (const supporter of selection.supportingUnits) {
    cells[supporter.placement.coordinate] = 'selected';
  }
}
