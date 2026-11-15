import type {
  Coordinate,
  LegalPlayerChoiceOptions,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';
import type { CellClickResult } from '@selection/core/types/cellClickResult';
import type { SeatSelection } from '@selection/core/types/seatSelection';
import { placeSetupUnit } from './placeSetupUnit';

/**
 * A click on a facing arrow in the deployment zone: places the selected unit on
 * that cell facing that way (§3.5.1). Called by `handleFacingClick`.
 */
export function handleSetupFacingClick(args: {
  coordinate: Coordinate;
  facing: UnitFacing;
  options: Extract<LegalPlayerChoiceOptions, { choiceType: 'setupUnits' }>;
  selection: SeatSelection;
}): CellClickResult {
  const { coordinate, facing, options, selection } = args;
  // The draft is not a deployment, so the arrow has no use.
  if (selection.kind !== 'setup') {
    return { selection };
  }
  // The draft with the unit placed, and the next unit selected.
  return placeSetupUnit({ coordinate, facing, options, selection });
}
