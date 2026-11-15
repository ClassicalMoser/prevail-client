import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import { emptySelection } from '../core/emptySelection';
import type { SeatSelection } from '../core/types/seatSelection';
import { initialIssueCommandSelection } from '../phases/issueCommand/initialSelection';
import { initialMoveUnitSelection } from '../phases/move/initialSelection';
import { initialRangedSelection } from '../phases/ranged/initialSelection';
import { initialRoutSelection } from '../phases/rout/initialSelection';
import { initialSetupSelection } from '../phases/setup/initialSelection';
import { initialSupportSelection } from '../phases/support/initialSelection';

/**
 * The empty draft that fits a choice: what the seat holds before the player
 * has picked anything. Called by `resetStagedSelection`, and by the undo
 * handlers when the draft and options no longer match. A choice with no
 * staging gets `idle`.
 */
export function selectionForOptions(
  options: LegalPlayerChoiceOptions | undefined,
): SeatSelection {
  // No choice is owed, so nothing is staged.
  if (options === undefined) {
    return emptySelection();
  }
  // Only the choices built up over several clicks hold a draft.
  switch (options.choiceType) {
    case 'setupUnits': {
      // The first unit to deploy is ready to place (§3.5.1).
      return initialSetupSelection(options);
    }
    case 'moveUnit': {
      // The commander stays behind unless the player brings it (§4.3.10).
      return initialMoveUnitSelection();
    }
    case 'issueCommand': {
      // No command is chosen yet; `resetStagedSelection` takes the first
      // offered.
      return initialIssueCommandSelection();
    }
    case 'performRangedAttack': {
      // The named shooter is ready to aim, with its legal targets lit
      // (§4.3.11).
      return initialRangedSelection(options);
    }
    case 'chooseRoutDiscard': {
      // No card is picked yet for the discard (§9.3.2).
      return initialRoutSelection();
    }
    case 'assignUnitSupport': {
      // The first support place is the one being filled (§10.4.4).
      return initialSupportSelection(options);
    }
    default: {
      // The choice needs no staging, so the seat holds nothing.
      return emptySelection();
    }
  }
}
