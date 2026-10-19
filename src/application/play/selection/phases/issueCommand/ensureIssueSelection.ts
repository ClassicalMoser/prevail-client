import type {
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '@application/play/selection/core/types';
import { selectIssueCommand } from './selectIssueCommand';

type IssueSelection = Extract<SeatSelection, { kind: 'issueCommand' }>;

/**
 * Recover a drifted draft.
 * Remaining issue slots are the same offer, so an empty draft takes the first.
 */
export function ensureIssueSelection(
  options: Extract<LegalPlayerChoiceOptions, { choiceType: 'issueCommand' }>,
  selection: SeatSelection,
  state: GameState,
): IssueSelection {
  const issueSelection: IssueSelection =
    selection.kind === 'issueCommand'
      ? selection
      : {
          kind: 'issueCommand',
          command: undefined,
          selected: [],
          lineStart: undefined,
          legalUnitCoordinates: [],
        };

  if (issueSelection.command !== undefined) {
    return issueSelection;
  }
  const offered = options.issueCommands.commands[0];
  if (offered === undefined) {
    return issueSelection;
  }
  const selected = selectIssueCommand(options, offered, state);
  if (selected.kind !== 'issueCommand') {
    return issueSelection;
  }
  return selected;
}
