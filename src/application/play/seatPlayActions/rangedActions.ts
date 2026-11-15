import { buildPerformRangedAttackSubmit } from '@selection';
import type { SeatPlayActionsDeps } from './types';

/**
 * The handler for sending a staged shot (§4.3.11). The shooter, target and
 * supporters are staged by board clicks; this only confirms.
 */
export function createRangedActions(deps: SeatPlayActionsDeps): {
  onConfirmPerformRangedAttack: () => void;
} {
  return {
    onConfirmPerformRangedAttack: () => {
      const options = deps.legalOptions();

      // TODO(wrong): a soft guard behind the gate `canConfirmPerformRanged` (`choiceGatesMemo`), which enables Confirm only for a staged target. Settle by throwing.
      if (options === undefined) {
        return;
      }

      // The shot as the draft stages it; `undefined` unless a target is picked.
      const event = buildPerformRangedAttackSubmit(options, deps.selection());

      // TODO(wrong): same gate; an unready draft reaching here was enabled wrongly.
      if (event !== undefined) {
        deps.submit(event);
      }
    },
  };
}
