import type { LegalPlayerChoiceOptionsFor } from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '../../core/types/seatSelection';
import { initialIssueCommandSelection } from './initialSelection';
import type { IssueSelection } from './issueSelection';

/**
 * The issue draft a click is read against: the seat's own, or a fresh one in
 * place of a draft of another kind.
 */
export function ensureIssueSelection(
  options: LegalPlayerChoiceOptionsFor<'issueCommands'>,
  selection: SeatSelection,
): IssueSelection {
  // TODO(composition): this recovers a draft of the wrong kind at click time, which `seatSelectionSync` and `resetStagedSelection` already settle whenever the options change. Settle by trusting the sync and throwing here on a draft of another kind (DESIGN, "Faults and absence").
  // A draft of another kind is replaced by an empty issue draft, so the click
  // is read against these orders.
  if (selection.kind !== 'issueCommands') {
    return initialIssueCommandSelection(options);
  }

  // The player's picks so far are kept.
  return selection;
}
