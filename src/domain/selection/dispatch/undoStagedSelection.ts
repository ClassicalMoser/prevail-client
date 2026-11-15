import type {
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '../core/types/seatSelection';
import { undoIssueCommand } from '../phases/issueCommand/undoIssueCommand';
import { undoMoveUnit } from '../phases/move/undoMoveUnit';
import { undoRanged } from '../phases/ranged/undoRanged';
import { undoRout } from '../phases/rout/undoRout';
import { undoSetup } from '../phases/setup/undoSetup';
import { undoSupport } from '../phases/support/undoSupport';

/**
 * Undo one stage of the current choice draft (last setup placement, issue
 * picks, move-unit target, etc.). Does not touch server state.
 */
export function undoStagedSelection(
  selection: SeatSelection,
  options: LegalPlayerChoiceOptions | undefined,
  state: GameState | undefined,
): SeatSelection {
  // Called by `draftActions.onUndo`, which the rail offers only when
  // `hasStagedUndo` says there is something to take back. "One step" differs by
  // choice; see each `undo*`.
  // No choice is owed, so there is nothing to take back.
  if (options === undefined) {
    return selection;
  }

  // The draft's own kind says which staging to unwind.
  switch (selection.kind) {
    case 'setup': {
      // The last unit set down is lifted off the board.
      return undoSetup(selection, options);
    }
    case 'issueCommand': {
      // The picks are cleared; the command stays chosen.
      return undoIssueCommand(selection, options, state);
    }
    case 'performRangedAttack': {
      // The target and supporters are cleared; the shooter stays.
      return undoRanged(selection, options);
    }
    case 'moveUnit': {
      // The commander is left behind again.
      return undoMoveUnit(selection);
    }
    case 'routDiscard': {
      // The discard picks are cleared.
      return undoRout();
    }
    case 'assignUnitSupport': {
      // The last unit given a place is taken out of it.
      return undoSupport(selection);
    }
    default: {
      // A draft with no staging has nothing to undo.
      return selection;
    }
  }
}
