import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { HighlightDraft } from '@selection/core/highlightDraft';

/** The ordered units with a shot left are the choice. */
export function applyChooseShooterHighlights(
  draft: HighlightDraft,
  options: Extract<LegalPlayerChoiceOptions, { choiceType: 'chooseShooter' }>,
): void {
  // A shooter must be ordered, unengaged and have a target (§4.3.11 step 1);
  // the rules list those, and each is a cell to click.
  for (const unit of options.rangedAttackers.attackers) {
    draft.cells[unit.placement.coordinate] = 'legal';
  }
}
