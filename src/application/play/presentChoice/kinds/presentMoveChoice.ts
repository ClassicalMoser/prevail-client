import type { PlayChoicePresentation } from '@ports';
import { boardProgressHint } from '@application/play/hints';
import { textOrEmpty } from '../fill/textOrEmpty';
import type { PresentPlayChoiceArgs } from '../fill/presentPlayChoiceArgs';

/**
 * Move-unit and move-commander share this rail.
 * The board is the control. The rail only shows progress and undo.
 */
function presentMoveChoice(
  base: PlayChoicePresentation,
  args: PresentPlayChoiceArgs,
): PlayChoicePresentation {
  const detail = textOrEmpty(boardProgressHint(args.selection));
  const move: PlayChoicePresentation = {
    ...base,
    detail,
    canUndo: args.canUndo,
    commanderRide:
      args.commanderWithMover && args.selection.kind === 'moveUnit'
        ? { bringing: args.selection.bringCommander }
        : undefined,
  };
  return move;
}

export { presentMoveChoice };
