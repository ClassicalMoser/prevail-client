import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { ChoiceListItem } from '@selection/core/types/choiceListItem';

/**
 * The buttons for playing a command card (§4.1.1): one per card in hand the
 * rules offered. Called by `choiceListItems`.
 */
export function itemsForChooseCard(
  options: Extract<LegalPlayerChoiceOptions, { choiceType: 'chooseCard' }>,
): ChoiceListItem[] {
  // The card's name is the button, and its id keys the button and lights the
  // card in the hand.
  return options.events.map((event) => ({
    id: event.card.id,
    label: event.card.name,
    event,
  }));
}
