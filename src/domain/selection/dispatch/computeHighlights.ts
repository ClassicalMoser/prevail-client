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

export function computeHighlights(
  options: LegalPlayerChoiceOptions | undefined,
  selection: SeatSelection,
  state?: GameState,
): PlayHighlights {
  const draft = emptyHighlightDraft();
  if (options === undefined) {
    return finalizeHighlights(draft);
  }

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
    case 'issueCommand': {
      applyIssueCommandHighlights(draft, selection);
      break;
    }
    case 'performRangedAttack': {
      applyRangedHighlights(draft, selection);
      break;
    }
    default: {
      break;
    }
  }

  return finalizeHighlights(draft);
}
