import type {
  Coordinate,
  LegalPlayerChoiceOptions,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';
import type { CellClickResult } from '../core/types/cellClickResult';
import type { SeatSelection } from '../core/types/seatSelection';
import { handleMoveUnitFacingClick } from '../phases/move/handleMoveUnitFacingClick';
import { handleSetupFacingClick } from '../phases/setup/handleSetupFacingClick';

/**
 * Place the selected setup unit by choosing a facing arrow on a legal cell.
 */
export function handleFacingClick(args: {
  coordinate: Coordinate;
  facing: UnitFacing;
  options: LegalPlayerChoiceOptions | undefined;
  selection: SeatSelection;
}): CellClickResult {
  const { coordinate, facing, options, selection } = args;
  // Called by `boardActions.onFacingClick`. Only two choices use arrows: setup
  // (place the unit facing that way) and the unit move (choose the ending and
  // so the path). For any other choice the arrow does nothing.
  // No choice is owed, so an arrow changes nothing.
  if (options === undefined) {
    return { selection };
  }

  // A deployment is a cell with a facing (§3.5.1), so the arrow places the
  // unit.
  if (options.choiceType === 'setupUnits') {
    return handleSetupFacingClick({ coordinate, facing, options, selection });
  }

  // A unit move ends on a cell with a facing (§5.3), so the arrow chooses the
  // move and sends it.
  if (options.choiceType === 'moveUnit') {
    return handleMoveUnitFacingClick({
      coordinate,
      facing,
      options,
      selection,
    });
  }

  // Every other choice has no arrows, so the draft stays.
  return { selection };
}
