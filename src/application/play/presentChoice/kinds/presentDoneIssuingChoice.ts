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
  // The one button is the stop; the rules force it when no order can be given
  // (§4.3.3).
  const doneIssuing: PlayChoicePresentation = {
    ...base,
    canDoneIssuing: args.canDoneIssuing,
  };

  // The rail offers the stop and nothing else.
  return doneIssuing;
}

export { presentDoneIssuingChoice };
