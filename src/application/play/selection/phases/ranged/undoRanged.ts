import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '@application/play/selection/core/types';
import { selectionForOptions } from '@application/play/selection/dispatch/selectionForOptions';
import { initialRangedSelection } from './initialSelection';

/** Undo clears the staged target and supporters; the shooter stays named. */
export function undoRanged(
  selection: Extract<SeatSelection, { kind: 'performRangedAttack' }>,
  options: LegalPlayerChoiceOptions,
): SeatSelection {
  if (options.choiceType !== 'performRangedAttack') {
    return selectionForOptions(options);
  }
  if (selection.target !== undefined || selection.supporters.length > 0) {
    return initialRangedSelection(options);
  }
  return selection;
}
