import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { HighlightDraft } from '@selection/core/highlightDraft';

/**
 * Lights the hand cards that may be committed (§8.4): the rules list one event
 * per committable card, and each card named lights as legal. Called by
 * `computeHighlights`.
 */
export function applyCommitCardHighlights(
  draft: HighlightDraft,
  options: Extract<
    LegalPlayerChoiceOptions,
    {
      choiceType:
        | 'commitToMelee'
        | 'commitToMovement'
        | 'commitToRangedAttack'
        | 'commitToRangedDefense';
    }
  >,
): void {
  // Every offered event names a card or declines; only a named card is on the
  // hand to light.
  for (const event of options.events) {
    if (typeof event.committedCard === 'object' && event.committedCard) {
      draft.cardIds[event.committedCard.id] = 'legal';
    }
  }
}
