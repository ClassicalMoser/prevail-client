import { PLAYER_CHOICE_EVENT_TYPE } from '@classicalmoser/prevail-rules/domain';
import type {
  IssueCommandEvent,
  LegalPlayerChoiceOptions,
  OrderSelection,
  PlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '../../core/types/seatSelection';
import { canConfirmIssueCommand } from './canConfirmIssueCommand';

/**
 * The issue-command event for the draft: the command and the units (or the
 * whole line) it is given to. `undefined` when the draft is not ready to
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

  // Which units the order reaches, in the order the player staged them. For a
  // line that is every unit of it in rank order, as `pickLineEnd` took it from
  // the rules' legal line.
  const units = selection.selected.map((entry) => entry.unit);
  // A lines order lists its whole line (§4.3.5); a units order names its units
  // (§4.3.2). The rules check that a listed line is all of a legal one.
  const named: OrderSelection =
    selection.command.size === 'lines'
      ? { selectionType: 'line', units }
      : { selectionType: 'units', units };

  // The order, as the rules will check it: this player, this command, these
  // units.
  const event: IssueCommandEvent = {
    eventType: PLAYER_CHOICE_EVENT_TYPE,
    choiceType: 'issueCommand',
    player: options.issueCommands.player,
    order: { command: selection.command, selection: named },
  };
  return event;
}
