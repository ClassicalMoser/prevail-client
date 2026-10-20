import type { PlayChoicePresentation } from '@ports';
import type { PresentPlayChoiceArgs } from '../fill/presentPlayChoiceArgs';

/**
 * The seat is only being asked to stop issuing.
 * No command list. The done button follows `canDoneIssuing`.
 */
function presentDoneIssuingChoice(
  base: PlayChoicePresentation,
  args: PresentPlayChoiceArgs,
): PlayChoicePresentation {
  const doneIssuing: PlayChoicePresentation = {
    ...base,
    canDoneIssuing: args.canDoneIssuing,
  };
  return doneIssuing;
}

export { presentDoneIssuingChoice };
