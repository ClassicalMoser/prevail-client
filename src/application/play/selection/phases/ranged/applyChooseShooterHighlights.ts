import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { HighlightDraft } from '@application/play/selection/core/highlightDraft';

/** The ordered units with a shot left are the choice. */
export function applyChooseShooterHighlights(
  draft: HighlightDraft,
  options: Extract<LegalPlayerChoiceOptions, { choiceType: 'chooseShooter' }>,
): void {
  for (const unit of options.rangedAttackers.attackers) {
    draft.cells[unit.placement.coordinate] = 'legal';
  }
}
