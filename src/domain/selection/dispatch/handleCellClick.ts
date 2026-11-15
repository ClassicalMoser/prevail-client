import type {
  Coordinate,
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type { CellClickResult } from '../core/types/cellClickResult';
import type { SeatSelection } from '../core/types/seatSelection';
import { handleIssueCommandCellClick } from '../phases/issueCommand/handleIssueCommandCellClick';
import { handleChooseMovingUnitCellClick } from '../phases/move/handleChooseMovingUnitCellClick';
import { handleMoveCommanderCellClick } from '../phases/move/handleMoveCommanderCellClick';
import { handleChooseShooterCellClick } from '../phases/ranged/handleChooseShooterCellClick';
import { handleRangedCellClick } from '../phases/ranged/handleRangedCellClick';
import { chooseMeleeCellClick } from '../phases/resolve/chooseMeleeCellClick';
import { chooseRetreatCellClick } from '../phases/resolve/chooseRetreatCellClick';
import { handleSetupCellClick } from '../phases/setup/handleSetupCellClick';
import { handleSupportCellClick } from '../phases/support/handleSupportCellClick';

/**
 * What a click on a board cell does for the current choice: the next draft,
 * and a submit when the click completes the choice. A click the choice has no
 * use for leaves the draft as it was. Called by `boardActions.onCellClick`.
 */
export function handleCellClick(args: {
  coordinate: Coordinate;
  options: LegalPlayerChoiceOptions | undefined;
  selection: SeatSelection;
  state: GameState;
}): CellClickResult {
  const { coordinate, options, selection, state } = args;
  // No choice is owed, so a click changes nothing.
  if (options === undefined) {
    return { selection };
  }

  // Each choice reads a click its own way: a unit to place, a cell to move
  // to, a unit to order, a target to aim at, a melee to fight.
  switch (options.choiceType) {
    case 'setupUnits': {
      // The click stages a deployment, or completes setup if it names the
      // commander's cell (§3.5.3).
      return handleSetupCellClick({ coordinate, options, selection });
    }
    case 'moveCommander': {
      // A click on a cell the commander may reach is the move (§4.2).
      return handleMoveCommanderCellClick({
        coordinate,
        options,
        selection,
        state,
      });
    }
    case 'chooseShooter': {
      // A click on an ordered unit names the next shooter (§4.3.11 step 1).
      return handleChooseShooterCellClick({
        coordinate,
        options,
        selection,
      });
    }
    case 'chooseMovingUnit': {
      // A click on an ordered unit names the next to move (§4.3.10 step 1).
      return handleChooseMovingUnitCellClick({
        coordinate,
        options,
        selection,
      });
    }
    case 'moveUnit': {
      // The unit is named already; the path is chosen on facing arrows.
      // A cell click is not the choice, so the draft stays.
      return { selection };
    }
    case 'assignUnitSupport': {
      // A click on a unit gives it, or takes it from, the support place being
      // filled (§10.4.4).
      return handleSupportCellClick({
        coordinate,
        options,
        selection,
        state,
      });
    }
    case 'chooseMeleeResolution': {
      // A click on an engaged space chooses that fight to resolve next
      // (§4.4.2).
      return chooseMeleeCellClick({ coordinate, options, selection });
    }
    case 'chooseRetreatOption': {
      // A click on a retreat's ending cell chooses that retreat (§9.1.3).
      return chooseRetreatCellClick({ coordinate, options, selection, state });
    }
    case 'issueCommand': {
      // A click picks a unit, or an end of a line, to receive the command
      // (§4.3.2, §4.3.3).
      return handleIssueCommandCellClick({
        coordinate,
        options,
        selection,
        state,
      });
    }
    case 'performRangedAttack': {
      // A click picks the target, or a supporter, of the shot (§4.3.11 steps 3
      // and 4).
      return handleRangedCellClick({
        coordinate,
        options,
        selection,
        state,
      });
    }
    default: {
      // A choice picked from a list or the hand has no board click; the draft
      // stays.
      return { selection };
    }
  }
}
