import type { PlayChoicePresentation } from '@ports';
import type { PresentPlayChoiceArgs } from '../fill/presentPlayChoiceArgs';

/**
 * Setup rail: undo a placement, and say when the next click stacks the commander.
 * `awaitingCommander` is read from the staged setup selection. Any other
 * selection kind means the commander is not waiting.
 */
function presentSetupChoice(
  base: PlayChoicePresentation,
  args: PresentPlayChoiceArgs,
): PlayChoicePresentation {
  // After the last unit is down the next click stacks the commander (§3.5.3),
  // and the rail says so.
  const awaitingCommander =
    args.selection.kind === 'setup' && args.selection.awaitingCommander;
  const setup: PlayChoicePresentation = {
    ...base,
    awaitingCommander,
    hasSetupUnits: args.hasSetupUnits,
    canUndo: args.canUndo,
  };

  // The rail shows Undo and the commander prompt.
  return setup;
}

export { presentSetupChoice };
