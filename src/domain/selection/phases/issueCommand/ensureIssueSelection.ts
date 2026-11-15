import type {
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '@selection/core/types/seatSelection';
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
  // TODO(composition): this recovers a draft of the wrong kind or with no command at click time, which `seatSelectionSync` and `resetStagedSelection` already settle whenever the options change. The "first offered command" step is also in `resetStagedSelection` and `undoIssueCommand`. Settle by one shared function, or by trusting the sync and throwing here on a draft of another kind (DESIGN, "Faults and absence").
  // A draft of another kind is replaced by an empty issue draft, so the click
  // is read against this order.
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

  // A command already chosen is kept, so a click never swaps the order the
  // player picked.
  if (issueSelection.command !== undefined) {
    return issueSelection;
  }

  // The remaining slots are one offer (§4.3.3), so the first one is the order
  // to fill.
  const offered = options.issueCommands.commands[0];

  // No command is offered, so the draft stays empty and the click does nothing.
  if (offered === undefined) {
    return issueSelection;
  }
  const selected = selectIssueCommand(options, offered, state);

  // TODO(composition): `selectIssueCommand` takes the wide options type and answers any `SeatSelection`, so this check only narrows; it cannot fail here. Settle by narrowing its parameter and return type.
  if (selected.kind !== 'issueCommand') {
    return issueSelection;
  }

  // The draft with the offered command chosen and its eligible units lit.
  return selected;
}
