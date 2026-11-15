import type { UnitInstance } from '@classicalmoser/prevail-rules/domain';
import { selectSetupUnit } from '@selection';
import type { SeatPlayActionsDeps } from './types';

/**
 * The handler for picking which unit to deploy next (§3.5.1) from the setup
 * strip. Placing it is a board click.
 */
export function createSetupActions(deps: SeatPlayActionsDeps): {
  onSelectSetupUnit: (unit: UnitInstance) => void;
} {
  return {
    onSelectSetupUnit: (unit) => {
      // The chosen unit is in hand for the next click on the zone; one already
      // placed is lifted.
      deps.setSelection(selectSetupUnit(deps.selection(), unit));
    },
  };
}
