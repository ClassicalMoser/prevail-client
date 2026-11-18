import type { LegalPlayerChoiceOptionsFor } from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '../../core/types/seatSelection';

/**
 * The draft for assigning unit support: nothing placed, and the first support
 * category active. Called by `selectionForOptions`.
 */
export function initialSupportSelection(
  options: LegalPlayerChoiceOptionsFor<'assignUnitSupport'>,
): SeatSelection {
  // The player starts on the first category with no unit placed (§10.4.4).
  return {
    kind: 'assignUnitSupport',
    activeSupport: options.assignUnitSupport.categories[0]?.unitSupport,
    assignments: [],
  };
}
