import { commanderWithMovingUnit, toggleBringCommander } from '../selection';
import type { SeatPlayActionsDeps } from './types';

export function createMoveActions(deps: SeatPlayActionsDeps): {
  onToggleBringCommander: () => void;
} {
  return {
    onToggleBringCommander: () => {
      // Only a commander standing with the unit can be brought.
      if (!commanderWithMovingUnit(deps.legalOptions(), deps.gameState())) {
        return;
      }
      deps.setSelection(toggleBringCommander(deps.selection()));
    },
  };
}
