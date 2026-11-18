import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import { unitKey } from '@gameState';
import type { SeatSelection } from '../../core/types/seatSelection';

/**
 * Takes back the last unit placed: it leaves the board and the first unplaced
 * unit is selected. If the draft was waiting for the commander, it stops
 * waiting.
 * Called by `undoStagedSelection`.
 */
export function undoSetup(
  selection: Extract<SeatSelection, { kind: 'setup' }>,
  options: LegalPlayerChoiceOptions,
): SeatSelection {
  // TODO(wrong): a soft guard behind two gates other layers own. `hasStagedUndo` is false with no placements, and `seatSelectionSync` keeps a setup draft only under `setupUnits` options. A question that should not be asked throws (DESIGN, "Faults and absence"); settle by throwing here with the missing thing named.
  if (
    options.choiceType !== 'setupUnits' ||
    selection.unitPlacements.length === 0
  ) {
    return selection;
  }

  // Undo takes back the most recent placement (the last in the draft's order).
  const placements = selection.unitPlacements.slice(0, -1);

  // The unit put in hand is the first of the rules' listed units still not
  // down. It is the unit just lifted only when units were placed in the listed
  // order.
  const remaining = options.setupUnits.units.filter(
    (unit) => !placements.some((p) => unitKey(p.unit) === unitKey(unit)),
  );
  // The draft with the last unit lifted, one unit in hand, and the commander
  // not yet awaited.
  return {
    kind: 'setup',
    selectedUnit: remaining.find(() => true),
    unitPlacements: placements,
    awaitingCommander: false,
    commanderCoordinate: undefined,
  };
}
