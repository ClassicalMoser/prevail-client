import type { PlayChoicePresentation } from '@ports';
import { boardProgressHint } from '@hints';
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
  // The hint says what to click next.
  const detail = textOrEmpty(
    boardProgressHint(args.selection, args.clickableUnits),
  );
  const move: PlayChoicePresentation = {
    ...base,
    detail,
    canUndo: args.canUndo,
    // A commander in the unit's space may ride or stay (§4.3.10); the toggle
    // shows only when the player has that choice.
    commanderRide:
      args.commanderWithMover && args.selection.kind === 'moveUnit'
        ? { bringing: args.selection.bringCommander }
        : undefined,
  };

  // The rail shows progress, the ride toggle when it applies, and Undo.
  return move;
}

export { presentMoveChoice };
