import type { UnitInstance } from '@classicalmoser/prevail-rules/domain';
import { unitKey } from '@gameState';
import type { SeatSelection } from '../../core/types/seatSelection';

/**
 * Select a setup unit to place. If it was already staged, lift it off the
 * board so it can be repositioned (also exits commander-wait).
 */
// Called by `setupActions.onSelectSetupUnit` (the strip of units) and
// `handleSetupCellClick` (a click on a placed unit).
export function selectSetupUnit(
  selection: SeatSelection,
  unit: UnitInstance,
): SeatSelection {
  // The draft is not a deployment, so the pick has no use.
  if (selection.kind !== 'setup') {
    return selection;
  }

  // A unit that was already down is lifted, so it can be set elsewhere; one
  // not yet down is simply chosen. Choosing a unit also ends the wait for the
  // commander, since a unit is out of place again.
  const placements = selection.unitPlacements.filter(
    (p) => unitKey(p.unit) !== unitKey(unit),
  );
  // The draft with this unit in hand and the rest of the army where it stood.
  return {
    kind: 'setup',
    selectedUnit: unit,
    unitPlacements: placements,
    awaitingCommander: false,
    commanderCoordinate: undefined,
  };
}
