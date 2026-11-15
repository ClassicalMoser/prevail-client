import { PLAYER_CHOICE_EVENT_TYPE } from '@classicalmoser/prevail-rules/domain';
import type {
  IssueCommandEvent,
  LegalPlayerChoiceOptions,
  PlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '@selection/core/types/seatSelection';
import { canConfirmIssueCommand } from './canConfirmIssueCommand';

/**
 * The issue-command event for the draft: the command and the units (or the two
 * ends of a line) it is given to. `undefined` when the draft is not ready to
 * send. Called by `issueCommandActions.onConfirmIssueCommand`; the Confirm
 * button is enabled by `canConfirmIssueCommand`.
 */
export function buildIssueCommandSubmit(
  options: LegalPlayerChoiceOptions,
  selection: SeatSelection,
): PlayerChoiceEvent | undefined {
  // Nothing is sent for a draft that does not name a command and a legal count
  // of picks (§4.3.2).
  if (
    options.choiceType !== 'issueCommand' ||
    selection.kind !== 'issueCommand' ||
    selection.command === undefined ||
    !canConfirmIssueCommand(selection)
  ) {
    return undefined;
  }

  // Which units the order reaches, in the order the player staged them.
  const units = selection.selected.map((entry) => entry.unit);
  // A line is named by its two ends alone; the rules say who stands between them.
  const first = units.at(0);
  const last = units.at(-1);
  // A lines order names one line by its ends (§4.3.5); a units order names its
  // units (§4.3.2).
  const named: IssueCommandEvent['selection'] =
    selection.command.size === 'lines' &&
    first !== undefined &&
    last !== undefined
      ? { selectionType: 'line', ends: [first, last] }
      : { selectionType: 'units', units };

  // The order, as the rules will check it: this player, this command, these
  // units.
  return {
    eventType: PLAYER_CHOICE_EVENT_TYPE,
    choiceType: 'issueCommand',
    player: options.issueCommands.player,
    command: selection.command,
    selection: named,
  };
}
