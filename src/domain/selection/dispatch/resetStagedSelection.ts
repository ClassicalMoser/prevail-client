import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import { emptySelection } from '../core/emptySelection';
import type { SeatSelection } from '../core/types/seatSelection';
import { selectionForOptions } from './selectionForOptions';

/** Drop the draft and rebuild the default selection for the current options. */
export function resetStagedSelection(
  options?: LegalPlayerChoiceOptions,
): SeatSelection {
  // Called by `seatSelectionSync` when the choice changes, and by
  // `draftActions` when the player resets. Staged picks are dropped.
  // No choice is owed, so nothing is staged.
  if (options === undefined) {
    return emptySelection();
  }

  // Every other choice starts from its own default draft.
  return selectionForOptions(options);
}
