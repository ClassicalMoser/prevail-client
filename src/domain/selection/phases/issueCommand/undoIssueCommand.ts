import type {
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '@selection/core/types/seatSelection';
import { selectionForOptions } from '@selection/dispatch/selectionForOptions';
import { initialIssueCommandSelection } from './initialSelection';
import { selectIssueCommand } from './selectIssueCommand';

/**
 * The draft after Undo: every pick cleared (units and a chosen line start), on
 * the same command. This is a full reset of the order, not one pick back.
 * Called by `undoStagedSelection`.
 */
export function undoIssueCommand(
  selection: Extract<SeatSelection, { kind: 'issueCommand' }>,
  options: LegalPlayerChoiceOptions,
  state: GameState | undefined,
): SeatSelection {
  // TODO(wrong): a soft fallback behind gates other layers own. Undo is offered only when `hasStagedUndo` holds, `seatSelectionSync` keeps an issue draft only under issue-command options, and options come from a snapshot, so neither branch can be reached. A fallback to `selectionForOptions` hands back a draft with no lit cells (or of another kind). A question that should not be asked throws (DESIGN, "Faults and absence"); settle by throwing, naming the missing options or snapshot.
  if (options.choiceType !== 'issueCommand' || state === undefined) {
    return selectionForOptions(options);
  }

  // Undo clears the picks but keeps the order the player chose; if none was
  // chosen, the first offered stands in (§4.3.3).
  const command = selection.command ?? options.issueCommands.commands[0];

  // TODO(wrong): see above; a choice with no offered command is not owed to a player.
  if (command === undefined) {
    return initialIssueCommandSelection();
  }

  // The same command with no picks, and its first-click cells lit again.
  return selectIssueCommand(options, command, state);
}
