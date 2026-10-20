import type { PlayChoicePresentation } from '@ports';
import { isCommitChoiceType } from '../selection';

/**
 * Fields the hand strip needs when this choice is resolved on the cards.
 * Undefined when the cards stay visible and are not the control.
 */
interface HandStripControl {
  choicePending: boolean;
  /** True only for a commit choice that may be refused from the strip. */
  canRefuseCommit: boolean;
}

function handStripControl(
  presentation: PlayChoicePresentation | undefined,
): HandStripControl | undefined {
  if (presentation === undefined) {
    return undefined;
  }
  const choiceType = presentation.options.choiceType;
  if (
    choiceType === 'chooseCard' ||
    choiceType === 'chooseRoutDiscard' ||
    choiceType === 'assignUnitSupport'
  ) {
    const control: HandStripControl = {
      choicePending: presentation.choicePending,
      canRefuseCommit: false,
    };
    return control;
  }
  if (isCommitChoiceType(choiceType)) {
    const control: HandStripControl = {
      choicePending: presentation.choicePending,
      canRefuseCommit: presentation.canRefuseCommit,
    };
    return control;
  }
  return undefined;
}

export { handStripControl };
export type { HandStripControl };
