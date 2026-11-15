import type { SeatSelection } from '../core/types/seatSelection';
import { handleSupportCellClick } from '../phases/support/handleSupportCellClick';
import { initialSupportSelection } from '../phases/support/initialSelection';
import { assignUnitSupportScenario } from './seatScenarios';
import type { Scenario } from './seatScenarios';

/**
 * White's support assignment (§10.4.4) with the units on E-5 and E-6 given the
 * two places its hand pays for, by clicks on those cells; the unit on E-7 goes
 * without. Imported only by specs.
 */
function supportFilledScenario(): Scenario<'assignUnitSupport'> & {
  selection: SeatSelection;
} {
  const { state, options } = assignUnitSupportScenario();
  const afterFirst = handleSupportCellClick({
    coordinate: 'E-5',
    options,
    selection: initialSupportSelection(options),
    state,
  });
  const afterSecond = handleSupportCellClick({
    coordinate: 'E-6',
    options,
    selection: afterFirst.selection,
    state,
  });
  return { state, options, selection: afterSecond.selection };
}

export { supportFilledScenario };
