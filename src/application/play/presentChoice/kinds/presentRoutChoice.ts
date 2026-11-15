import type { PlayChoicePresentation } from '@ports';
import { routDiscardHint } from '@hints';
import { textOrEmpty } from '../fill/textOrEmpty';
import type { PresentPlayChoiceArgs } from '../fill/presentPlayChoiceArgs';

/**
 * Rout discard rail. The cards themselves live on the hand, not in `items`.
 * This view only carries the "discard N" hint.
 */
function presentRoutChoice(
  base: PlayChoicePresentation,
  args: PresentPlayChoiceArgs,
): PlayChoicePresentation {
  // The hint says how many cards are owed and how many are picked (§9.3.2).
  const detail = textOrEmpty(routDiscardHint(base.options, args.selection));
  const rout: PlayChoicePresentation = {
    ...base,
    detail,
  };

  // The rail only counts; the discard is sent when the last card is clicked in
  // the hand.
  return rout;
}

export { presentRoutChoice };
