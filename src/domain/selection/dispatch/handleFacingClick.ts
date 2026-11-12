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
  if (options === undefined) {
    return { selection };
  }

  if (options.choiceType === 'setupUnits') {
    return handleSetupFacingClick({ coordinate, facing, options, selection });
  }

  if (options.choiceType === 'moveUnit') {
    return handleMoveUnitFacingClick({
      coordinate,
      facing,
      options,
      selection,
    });
  }

  return { selection };
}
