import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { HighlightDraft } from '@selection/core/highlightDraft';

/** The ordered units that have not yet moved are the choice. */
export function applyChooseMovingUnitHighlights(
  draft: HighlightDraft,
  options: Extract<
    LegalPlayerChoiceOptions,
    { choiceType: 'chooseMovingUnit' }
  >,
): void {
  // Only the ordered units that have not yet moved can be named (§4.3.9,
  // §4.3.10 step 1), so those are the cells to click.
  for (const unit of options.moveUnits.units) {
    draft.cells[unit.placement.coordinate] = 'legal';
  }
}
