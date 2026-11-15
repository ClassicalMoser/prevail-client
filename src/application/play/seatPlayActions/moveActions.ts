import { commanderWithMovingUnit, toggleBringCommander } from '@selection';
import type { SeatPlayActionsDeps } from './types';

/**
 * The handler for the commander's ride on a unit move (§4.3.10). The unit and
 * its path are sent by board clicks; only this flag is staged.
 */
export function createMoveActions(deps: SeatPlayActionsDeps): {
  onToggleBringCommander: () => void;
} {
  return {
    onToggleBringCommander: () => {
      // Only a commander standing with the unit can be brought.
      // TODO(wrong): a soft second guard behind the gate `commanderRide` (`presentMoveChoice`), which shows the toggle only when `commanderWithMovingUnit` holds. Settle by throwing.
      if (!commanderWithMovingUnit(deps.legalOptions(), deps.gameState())) {
        return;
      }
      // The ride is flipped and read when the player clicks the unit's ending.
      deps.setSelection(toggleBringCommander(deps.selection()));
    },
  };
}
