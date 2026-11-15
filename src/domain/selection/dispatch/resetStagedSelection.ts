import type {
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import { emptySelection } from '../core/emptySelection';
import type { SeatSelection } from '../core/types/seatSelection';
import { initialIssueCommandSelection } from '../phases/issueCommand/initialSelection';
import { selectIssueCommand } from '../phases/issueCommand/selectIssueCommand';
import { selectionForOptions } from './selectionForOptions';

/** Drop the draft and rebuild the default selection for the current options. */
export function resetStagedSelection(
  options?: LegalPlayerChoiceOptions,
  state?: GameState,
): SeatSelection {
  // Called by `seatSelectionSync` when the choice changes, and by
  // `draftActions` when the player resets. Staged picks are dropped; for a
  // command order the first offered command is taken up.
  // No choice is owed, so nothing is staged.
  if (options === undefined) {
    return emptySelection();
  }

  // The remaining command slots are one offer (§4.3.3), so the seat starts with
  // the first one chosen and its eligible units lit.
  // TODO(composition): "first offered command, else the empty issue draft" is also written in `ensureIssueSelection` and `undoIssueCommand`. Settle by one function in `phases/issueCommand` that all three call.
  if (options.choiceType === 'issueCommand' && state !== undefined) {
    const offered = options.issueCommands.commands[0];
    if (offered !== undefined) {
      // The draft starts on the offered command, with its legal units lit.
      return selectIssueCommand(options, offered, state);
    }
    // No command is offered; the draft is empty.
    return initialIssueCommandSelection();
  }

  // Every other choice starts from its own default draft.
  return selectionForOptions(options);
}
