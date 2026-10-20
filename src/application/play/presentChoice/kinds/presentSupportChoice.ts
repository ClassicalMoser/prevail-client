import type { PlayChoicePresentation } from '@ports';
import { assignUnitSupportHint } from '@application/play/hints';
import { textOrEmpty } from '../fill/textOrEmpty';
import type { PresentPlayChoiceArgs } from '../fill/presentPlayChoiceArgs';

/**
 * Unit-support rail: hint, confirm, and undo.
 * The hand is where a category is chosen. This view does not list cards.
 */
function presentSupportChoice(
  base: PlayChoicePresentation,
  args: PresentPlayChoiceArgs,
): PlayChoicePresentation {
  const detail = textOrEmpty(
    assignUnitSupportHint(base.options, args.selection),
  );
  const support: PlayChoicePresentation = {
    ...base,
    detail,
    canConfirm: args.canConfirmAssignUnitSupport,
    canUndo: args.canUndo,
  };
  return support;
}

export { presentSupportChoice };
