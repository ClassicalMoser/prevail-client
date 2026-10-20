import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';
import { choiceListItems, isCommitChoiceType } from '../selection';
import type { ChoiceListItem } from '../selection';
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
  const choiceItemsInternal = createMemo(() => {
    const options = args.legalOptions();
    if (
      options !== undefined &&
      (options.choiceType === 'chooseCard' ||
        options.choiceType === 'chooseRoutDiscard' ||
        isCommitChoiceType(options.choiceType))
    ) {
      const none: ChoiceListItem[] = [];
      return none;
    }
    const items = choiceListItems(options, args.readGameState()?.boardState);
    return items;
  });
  return choiceItemsInternal;
}

export { createChoiceItemsMemo };
