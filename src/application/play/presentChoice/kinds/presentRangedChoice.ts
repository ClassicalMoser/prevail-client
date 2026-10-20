import type { PlayChoicePresentation } from '@ports';
import { boardProgressHint } from '@application/play/hints';
import { textOrEmpty } from '../fill/textOrEmpty';
import type { PresentPlayChoiceArgs } from '../fill/presentPlayChoiceArgs';

/**
 * Ranged-attack rail: progress, confirm, undo.
 * Attacker, target, and supporters are staged on the board, not listed here.
 */
function presentRangedChoice(
  base: PlayChoicePresentation,
  args: PresentPlayChoiceArgs,
): PlayChoicePresentation {
  const detail = textOrEmpty(boardProgressHint(args.selection));
  const ranged: PlayChoicePresentation = {
    ...base,
    detail,
    canConfirm: args.canConfirmPerformRanged,
    canUndo: args.canUndo,
  };
  return ranged;
}

export { presentRangedChoice };
