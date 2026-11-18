import type { PlayChoicePresentation } from '@ports';
import { boardProgressHint } from '@hints';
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
  // The hint says whether the target or supporters are still to pick (§4.3.11).
  const detail = textOrEmpty(
    boardProgressHint(args.selection, args.clickableUnits),
  );
  const ranged: PlayChoicePresentation = {
    ...base,
    detail,
    canConfirm: args.canConfirmPerformRanged,
    canUndo: args.canUndo,
  };

  // The rail shows progress, Confirm once a target is picked, and Undo.
  return ranged;
}

export { presentRangedChoice };
