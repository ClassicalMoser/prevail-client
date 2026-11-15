import type { UnitInstance } from '@classicalmoser/prevail-rules/domain';
import { selectSetupUnit } from '@selection';
import type { SeatPlayActionsDeps } from './types';
import { unlockDraft } from './unlockDraft';

/**
 * The handler for picking which unit to deploy next (§3.5.1) from the setup
 * strip. Placing it is a board click.
 */
export function createSetupActions(deps: SeatPlayActionsDeps): {
  onSelectSetupUnit: (unit: UnitInstance) => void;
} {
  return {
    onSelectSetupUnit: (unit) => {
      // TODO(wrong): `unlockDraft` clears `pending` before the click is read, and the board is not disabled while a choice is pending, so a second click on a one-click choice passes the `pending` guard in `submitPlayerChoice` and sends the choice twice. Settle by releasing only when the click changes the draft, or by disabling the board while `choicePending`.
      unlockDraft(deps);

      // The chosen unit is in hand for the next click on the zone; one already
      // placed is lifted.
      deps.setSelection(selectSetupUnit(deps.selection(), unit));
    },
  };
}
