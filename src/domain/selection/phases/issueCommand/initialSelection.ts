import type { LegalPlayerChoiceOptionsFor } from '@classicalmoser/prevail-rules/domain';
import type { IssueSelection } from './issueSelection';

/**
 * The draft for issuing orders before any pick: the card's command, and no
 * unit or line chosen. The cells the first click may take are asked of the
 * rules when lit (`issueClickableCoordinates`). Called by
 * `selectionForOptions`, and by `ensureIssueSelection` for a draft of
 * another kind.
 */
export function initialIssueCommandSelection(
  options: LegalPlayerChoiceOptionsFor<'issueCommands'>,
): IssueSelection {
  // The player spends the command on their card in play (§4.3.1), and has
  // picked nothing for it yet.
  const selection: IssueSelection = {
    kind: 'issueCommands',
    command: options.issueCommands.command,
    units: [],
    lines: [],
    lineStart: undefined,
  };
  return selection;
}
