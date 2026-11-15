import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { ChoiceListItem } from '@selection/core/types/choiceListItem';

/**
 * The buttons for a commitment (§8): one per card the rules offered, and a
 * decline, since commitment is optional (§8.3). Called by `choiceListItems`.
 */
export function itemsForCommit(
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
): ChoiceListItem[] {
  return options.events.map((event) => {
    // The decline event has no card; its button says so, and its key names the
    // moment so it differs between commitments.
    if (event.committedCard === null) {
      return {
        id: `commit-refuse-${options.choiceType}`,
        label: "Don't commit",
        event,
      };
    }

    // A committed card is shown by its name; its id keys the button and lights
    // the same card in the hand.
    return {
      id: event.committedCard.id,
      label: event.committedCard.name,
      event,
    };
  });
}
