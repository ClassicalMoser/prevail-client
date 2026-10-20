import type { PlayChoicePresentation } from '@ports';
import { routDiscardHint } from '@application/play/hints';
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
  const detail = textOrEmpty(routDiscardHint(base.options, args.selection));
  const rout: PlayChoicePresentation = {
    ...base,
    detail,
  };
  return rout;
}

export { presentRoutChoice };
