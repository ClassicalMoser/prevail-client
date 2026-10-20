import type { PlayChoicePresentation } from '@ports';
import { listItems } from '../fill/listItems';
import type { PresentPlayChoiceArgs } from '../fill/presentPlayChoiceArgs';

/**
 * Resolve choices answered by a button list: melee, rally, retreat.
 * `chooseCard` is not this view. That choice is answered from the hand.
 */
function presentListChoice(
  base: PlayChoicePresentation,
  args: PresentPlayChoiceArgs,
): PlayChoicePresentation {
  const items = listItems(args.choiceItems);
  const list: PlayChoicePresentation = {
    ...base,
    items,
  };
  return list;
}

export { presentListChoice };
