import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { HighlightDraft } from '@selection/core/highlightDraft';
import type { SeatSelection } from '@selection/core/types/seatSelection';

/**
 * Lights the hand cards that may pay a rout's Morale (§9.3.2): every card the
 * rules listed is legal, and the ones already picked are selected. Called by
 * `computeHighlights`.
 */
export function applyRoutDiscardHighlights(
  draft: HighlightDraft,
  options: Extract<
    LegalPlayerChoiceOptions,
    { choiceType: 'chooseRoutDiscard' }
  >,
  selection: SeatSelection,
): void {
  // The discard is chosen freely from the hand (§9.3.2), so each listed card is
  // a pick; one already in the draft shows as chosen.
  for (const id of options.routDiscard.cardIds) {
    draft.cardIds[id] =
      selection.kind === 'routDiscard' && selection.selectedCardIds.includes(id)
        ? 'selected'
        : 'legal';
  }
}
