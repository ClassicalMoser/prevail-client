import type {
  Command,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import { emptySelection } from '../../core/emptySelection';
import type { SeatSelection } from '../../core/types/seatSelection';

/**
 * The draft for filling in one offered command: nothing picked. The cells the
 * first click may take are asked of the rules when lit
 * (`issueClickableCoordinates`). Called by `issueCommandActions.onSelectIssueCommand` when the
 * player picks a command button, and by the reset and ensure paths for the
 * first offer.
 */
export function selectIssueCommand(
  options: LegalPlayerChoiceOptions,
  command: Command,
): SeatSelection {
  // TODO(wrong): a soft guard behind a gate another layer owns. `issueCommandLabels` is empty unless the choice is issue-command, so the only caller that hands over a command always holds issue-command options. A question that should not be asked throws (DESIGN, "Faults and absence"), and an empty draft here would wipe the player's picks without a word. Settle by narrowing the parameter to the issue-command options, which removes the branch.
  if (options.choiceType !== 'issueCommand') {
    return emptySelection();
  }
  // A new command starts with no picks.
  return {
    kind: 'issueCommand',
    command,
    selected: [],
    lineStart: undefined,
  };
}
