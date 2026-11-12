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

export function handleCellClick(args: {
  coordinate: Coordinate;
  options: LegalPlayerChoiceOptions | undefined;
  selection: SeatSelection;
  state: GameState;
}): CellClickResult {
  const { coordinate, options, selection, state } = args;
  if (options === undefined) {
    return { selection };
  }

  switch (options.choiceType) {
    case 'setupUnits': {
      return handleSetupCellClick({ coordinate, options, selection });
    }
    case 'moveCommander': {
      return handleMoveCommanderCellClick({
        coordinate,
        options,
        selection,
        state,
      });
    }
    case 'chooseShooter': {
      return handleChooseShooterCellClick({
        coordinate,
        options,
        selection,
      });
    }
    case 'chooseMovingUnit': {
      return handleChooseMovingUnitCellClick({
        coordinate,
        options,
        selection,
      });
    }
    case 'moveUnit': {
      // The unit is named already; the path is chosen on facing arrows.
      return { selection };
    }
    case 'assignUnitSupport': {
      return handleSupportCellClick({
        coordinate,
        options,
        selection,
        state,
      });
    }
    case 'chooseMeleeResolution': {
      return chooseMeleeCellClick({ coordinate, options, selection });
    }
    case 'chooseRetreatOption': {
      return chooseRetreatCellClick({ coordinate, options, selection, state });
    }
    case 'issueCommand': {
      return handleIssueCommandCellClick({
        coordinate,
        options,
        selection,
        state,
      });
    }
    case 'performRangedAttack': {
      return handleRangedCellClick({
        coordinate,
        options,
        selection,
        state,
      });
    }
    default: {
      return { selection };
    }
  }
}
