import type { UnitSupport } from '@classicalmoser/prevail-rules/domain';
import {
  buildAssignUnitSupportSubmit,
  selectAssignUnitSupportCard,
} from '@selection';
import type { SeatPlayActionsDeps } from './types';

/**
 * The handlers for the unit support assignment (§10.4.4): pick which category
 * the next unit fills, and send the finished assignment.
 */
export function createSupportActions(deps: SeatPlayActionsDeps): {
  onConfirmAssignUnitSupport: () => void;
  onSelectAssignUnitSupportCard: (card: { unitSupport: UnitSupport }) => void;
} {
  return {
    onConfirmAssignUnitSupport: () => {
      const options = deps.legalOptions();

      // TODO(wrong): a soft guard behind the gate `canConfirmAssignUnitSupport` (`choiceGatesMemo`), which enables Confirm only for a maximal assignment (§10.4.5). Settle by throwing.
      if (options === undefined) {
        return;
      }

      // The assignment as the draft stages it; `undefined` unless it is
      // maximal.
      const event = buildAssignUnitSupportSubmit(options, deps.selection());

      // TODO(wrong): same gate; an unready draft reaching here was enabled wrongly.
      if (event !== undefined) {
        deps.submit(event);
      }
    },
    onSelectAssignUnitSupportCard: (card) => {
      const options = deps.legalOptions();

      // TODO(wrong): a soft guard behind a gate another layer owns. Category buttons and hand clicks route here only under an assignment choice, which has options. Settle by throwing.
      if (options === undefined) {
        return;
      }

      // Unit clicks now fill this category's places (§10.4.4).
      deps.setSelection(
        selectAssignUnitSupportCard(options, deps.selection(), card),
      );
    },
  };
}
