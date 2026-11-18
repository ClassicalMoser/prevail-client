import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '../../core/types/seatSelection';
import { selectionForOptions } from '../../dispatch/selectionForOptions';
import { initialRangedSelection } from './initialSelection';

/** Undo clears the staged target and supporters; the shooter stays named. */
export function undoRanged(
  selection: Extract<SeatSelection, { kind: 'performRangedAttack' }>,
  options: LegalPlayerChoiceOptions,
): SeatSelection {
  // TODO(wrong): a soft fallback behind gates other layers own. Undo is offered only when `hasStagedUndo` holds and `seatSelectionSync` keeps an aim draft only under ranged-attack options, so a mismatch is a fault. `selectionForOptions` here hands back a draft of another kind without a word. A question that should not be asked throws (DESIGN, "Faults and absence"); settle by throwing, or by narrowing the parameter to the ranged-attack options.
  if (options.choiceType !== 'performRangedAttack') {
    return selectionForOptions(options);
  }

  // Undo clears the target and any supporters at once, back to the shooter with
  // its targets lit (§4.3.11).
  if (
    selection.targetUnit !== undefined ||
    selection.supportingUnits.length > 0
  ) {
    return initialRangedSelection(options);
  }

  // Nothing but the shooter is staged, and the shooter was named by an earlier
  // choice, so there is nothing to take back.
  return selection;
}
