import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { HighlightDraft } from '@selection/core/highlightDraft';

/**
 * Lights the command cards the player may play this round (§4.1.1): one per
 * listed event. Called by `computeHighlights`.
 */
export function applyChooseCardHighlights(
  draft: HighlightDraft,
  options: Extract<LegalPlayerChoiceOptions, { choiceType: 'chooseCard' }>,
): void {
  // Each card the rules offered to play is lit in the hand.
  for (const event of options.events) {
    draft.cardIds[event.card.id] = 'legal';
  }
}
