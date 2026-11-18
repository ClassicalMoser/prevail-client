import { isCommitmentChoiceType } from '@classicalmoser/prevail-rules/domain';
import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';
import { choiceListItems } from '@selection';
import type { ChoiceListItem } from '@selection';
import type { SeatPlayViewMemoArgs } from './seatPlayViewMemoTypes';

/**
 * Resolve-list buttons that still carry the rules event.
 * Card, rout, and commit choices are answered from the hand or the refuse
 * button, so this list stays empty for them. The session looks an id up
 * here when a list button is clicked.
 */
function createChoiceItemsMemo(
  args: SeatPlayViewMemoArgs,
): Accessor<ChoiceListItem[]> {
  // The list buttons follow the choice owed. The rail's buttons are looked up
  // by id when clicked, so the event stays here.
  const choiceItemsInternal = createMemo(() => {
    const options = args.legalOptions();

    // TODO(composition): `choiceListItems` builds items for a card choice and the commits, and this memo then blanks them, while `commitActions` calls `choiceListItems` directly for the same two. Two answers to "which choices have buttons" exist. Settle by one, in `@selection`.
    // A card, rout or commitment is answered from the hand (or the decline
    // control), so the rail has no list for it.
    if (
      options !== undefined &&
      (options.choiceType === 'chooseCard' ||
        options.choiceType === 'chooseRoutDiscard' ||
        isCommitmentChoiceType(options.choiceType))
    ) {
      const none: ChoiceListItem[] = [];
      return none;
    }
    const items = choiceListItems(options, args.gameState());

    // The buttons for a melee, rally or retreat, each carrying the rules'
    // event.
    return items;
  });
  return choiceItemsInternal;
}

export { createChoiceItemsMemo };
