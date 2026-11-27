import type {
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import {
  emptyHighlightDraft,
  finalizeHighlights,
} from '../core/highlightDraft';
import type { PlayHighlights } from '../core/types/playHighlights';
import type { SeatSelection } from '../core/types/seatSelection';
import { applyCommitCardHighlights } from '../phases/commit/applyCommitCardHighlights';
import { applyIssueCommandHighlights } from '../phases/issueCommand/applyIssueCommandHighlights';
import { clickableUnitCoordinates } from './clickableUnitCoordinates';
import { applyChooseMovingUnitHighlights } from '../phases/move/applyChooseMovingUnitHighlights';
import { applyMoveCommanderHighlights } from '../phases/move/applyMoveCommanderHighlights';
import { applyMoveUnitHighlights } from '../phases/move/applyMoveUnitHighlights';
import { applyChooseShooterHighlights } from '../phases/ranged/applyChooseShooterHighlights';
import { applyRangedHighlights } from '../phases/ranged/applyRangedHighlights';
import { applyChooseCardHighlights } from '../phases/resolve/applyChooseCardHighlights';
import {
  applyMeleeResolutionHighlights,
  applyRetreatOptionHighlights,
} from '../phases/resolve/applySimpleCellHighlights';
import { applyRoutDiscardHighlights } from '../phases/rout/applyRoutDiscardHighlights';
import { applySetupHighlights } from '../phases/setup/applySetupHighlights';
import { applySupportHighlights } from '../phases/support/applySupportHighlights';

/**
 * What the table lights for the current choice and draft: legal cells and
 * cards, picks already staged, and cells that show facing arrows. Rebuilt on
 * every change, from the options and the draft alone. Called by
 * `boardCellsMemo`
 * and the hand memos.
 */
export function computeHighlights(
  options: LegalPlayerChoiceOptions | undefined,
  selection: SeatSelection,
  state?: GameState,
): PlayHighlights {
  // Each call lights the table afresh, so a finished choice leaves nothing lit.
  const draft = emptyHighlightDraft();

  // No choice is owed to this seat, so nothing is lit.
  if (options === undefined) {
    return finalizeHighlights(draft);
  }

  // What lights up is the choice's own legal picks. Some choices light from
  // the options alone (the pick is one click), others from the draft too (a
  // pick already made changes what is still legal).
  switch (options.choiceType) {
    case 'setupUnits': {
      applySetupHighlights(draft, options, selection);
      break;
    }
    case 'moveCommander': {
      applyMoveCommanderHighlights(draft, options);
      break;
    }
    case 'chooseShooter': {
      applyChooseShooterHighlights(draft, options);
      break;
    }
    case 'chooseMovingUnit': {
      applyChooseMovingUnitHighlights(draft, options);
      break;
    }
    case 'moveUnit': {
      applyMoveUnitHighlights(draft, options);
      break;
    }
    case 'chooseMeleeResolution': {
      applyMeleeResolutionHighlights(draft, options);
      break;
    }
    case 'chooseRetreatOption': {
      applyRetreatOptionHighlights(draft, options, state);
      break;
    }
    case 'chooseCard': {
      applyChooseCardHighlights(draft, options);
      break;
    }
    case 'commitToMelee':
    case 'commitToMovement':
    case 'commitToRangedAttack':
    case 'commitToRangedDefense': {
      applyCommitCardHighlights(draft, options);
      break;
    }
    case 'chooseRoutDiscard': {
      applyRoutDiscardHighlights(draft, options, selection);
      break;
    }
    case 'assignUnitSupport': {
      applySupportHighlights(draft, { options, selection, state });
      break;
    }
    case 'issueCommands': {
      applyIssueCommandHighlights(
        draft,
        selection,
        clickableUnitCoordinates(options, selection, state),
      );
      break;
    }
    case 'performRangedAttack': {
      applyRangedHighlights(
        draft,
        selection,
        clickableUnitCoordinates(options, selection, state),
      );
      break;
    }
    default: {
      // A choice with no board or hand gesture (a list, a yes or no) lights
      // nothing.
      break;
    }
  }

  // The table lights what the handler marked.
  return finalizeHighlights(draft);
}
