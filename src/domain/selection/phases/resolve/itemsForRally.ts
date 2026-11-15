import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { ChoiceListItem } from '@selection/core/types/choiceListItem';

/**
 * The buttons for the cleanup rally (§10.3.1): rally, or decline. Called by
 * `choiceListItems`.
 */
export function itemsForRally(
  options: Extract<LegalPlayerChoiceOptions, { choiceType: 'chooseRally' }>,
): ChoiceListItem[] {
  // Rallying is optional (§10.3.4), so the player may skip it; the events are
  // told apart by position.
  return options.events.map((event, index) => ({
    id: `rally-${index}`,
    label: event.performRally ? 'Rally' : 'Skip rally',
    event,
  }));
}
