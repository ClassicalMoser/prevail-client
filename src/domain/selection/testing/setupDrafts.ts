import { handleSetupCellClick } from '../phases/setup/handleSetupCellClick';
import { initialSetupSelection } from '../phases/setup/initialSelection';
import type { SeatSelection } from '../core/types/seatSelection';
import { setupScenario } from './seatScenarios';
import type { Scenario } from './seatScenarios';

/**
 * White's deployment (§3.5) with both reserve units set down by clicks on A-3
 * and A-4: the draft the seat holds while it waits for the commander's cell.
 * Imported only by specs.
 */
function allUnitsPlacedScenario(): Scenario<'setupUnits'> & {
  selection: SeatSelection;
} {
  const { state, options } = setupScenario();
  // The first click sets the first reserve unit on A-3, the second sets the
  // next on A-4; that is every unit white has in reserve.
  const afterFirst = handleSetupCellClick({
    coordinate: 'A-3',
    options,
    selection: initialSetupSelection(options),
  });
  const afterSecond = handleSetupCellClick({
    coordinate: 'A-4',
    options,
    selection: afterFirst.selection,
  });
  return { state, options, selection: afterSecond.selection };
}

export { allUnitsPlacedScenario };
