import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { HighlightDraft } from '@application/play/selection/core/highlightDraft';

/** The ordered units that have not yet moved are the choice. */
export function applyChooseMovingUnitHighlights(
  draft: HighlightDraft,
  options: Extract<
    LegalPlayerChoiceOptions,
    { choiceType: 'chooseMovingUnit' }
  >,
): void {
  for (const unit of options.moveUnits.units) {
    draft.cells[unit.placement.coordinate] = 'legal';
  }
}
