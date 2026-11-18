import { isCommitmentChoiceType } from '@classicalmoser/prevail-rules/domain';
import type { PlayChoicePresentation } from '@ports';

/**
 * Fields the hand strip needs when this choice is resolved on the cards.
 * Undefined when the cards stay visible and are not the control.
 */
interface HandStripControl {
  /**
   * A choice is in flight, so the strip's cards are off until the server
   * answers. Read by `PlayPage`.
   */
  choicePending: boolean;
  /** True only for a commit choice that may be refused from the strip. */
  canRefuseCommit: boolean;
}

// TODO(composition): a pure function of the rail's presentation with no state or port, and the list of choices answered from the hand is a decision about the choice kinds. Settle by moving it beside `presentPlayChoice`, or into `@stateViews`, where it can be specced with the presenters.
/**
 * Whether this choice is answered by clicking a card in the hand, and if so
 * what
 * the strip needs. `undefined` when the cards are shown but are not the
 * control.
 */
function handStripControl(
  presentation: PlayChoicePresentation | undefined,
): HandStripControl | undefined {
  // No choice is owed, so the hand is only a display.
  if (presentation === undefined) {
    return undefined;
  }
  const choiceType = presentation.options.choiceType;
  // A card is played (§4.1.1), paid for a rout (§9.3.2) or counted toward
  // unit support (§10.4) by clicking it, so the hand is the control.
  if (
    choiceType === 'chooseCard' ||
    choiceType === 'chooseRoutDiscard' ||
    choiceType === 'assignUnitSupport'
  ) {
    const control: HandStripControl = {
      choicePending: presentation.choicePending,
      canRefuseCommit: false,
    };
    // The hand is the control and offers no decline.
    return control;
  }

  // A commitment is made from the hand (§8.1), and the strip also carries the
  // decline since it is optional (§8.3).
  if (isCommitmentChoiceType(choiceType)) {
    const control: HandStripControl = {
      choicePending: presentation.choicePending,
      canRefuseCommit: presentation.canRefuseCommit,
    };
    // The hand is the control, with a decline while the rules still offer one.
    return control;
  }

  // Every other choice is answered on the board or the rail, so the hand is
  // only shown.
  return undefined;
}

export { handStripControl };
export type { HandStripControl };
