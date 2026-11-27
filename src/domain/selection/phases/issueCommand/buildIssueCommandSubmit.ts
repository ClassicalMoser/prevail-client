import { PLAYER_CHOICE_EVENT_TYPE } from '@classicalmoser/prevail-rules/domain';
import type {
  CommandAllocation,
  IssueCommandsEvent,
  LegalPlayerChoiceOptions,
  PlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '../../core/types/seatSelection';

/**
 * The issue-commands event for the draft: the card's command spent on the
 * units, or the lines, picked. `undefined` while nothing is picked, or a line
 * has only one end; ordering nobody is the player's other button
 * (`buildNoOrdersSubmit`). Whether the orders are legal is the rules' to say
 * (`rulesAccept`). Called by `issueCommandActions.onConfirmIssueCommand`,
 * `handleIssueCommandCellClick` and `choiceGatesMemo`.
 */
export function buildIssueCommandSubmit(
  options: LegalPlayerChoiceOptions,
  selection: SeatSelection,
): PlayerChoiceEvent | undefined {
  // Nothing is built for another choice, or a draft of another kind.
  if (
    options.choiceType !== 'issueCommands' ||
    selection.kind !== 'issueCommands'
  ) {
    return undefined;
  }

  // A line is named by both its ends (§4.3.5), so the orders wait for the
  // second.
  if (selection.lineStart !== undefined) {
    return undefined;
  }

  // A units command names its units (§4.3.2); a lines command lists each line
  // whole, in rank order (§4.3.3, §4.3.5). Each unit is named by who it is.
  const allocation: CommandAllocation =
    selection.command.size === 'lines'
      ? {
          allocationType: 'lines',
          lines: selection.lines.map((line) => line.map((entry) => entry.unit)),
        }
      : {
          allocationType: 'units',
          units: selection.units.map((entry) => entry.unit),
        };

  // Nothing picked is not a draft to confirm.
  const picked =
    allocation.allocationType === 'lines'
      ? allocation.lines.length
      : allocation.units.length;
  if (picked === 0) {
    return undefined;
  }

  // The orders, as the rules will check them: this player, this allocation.
  const event: IssueCommandsEvent = {
    eventType: PLAYER_CHOICE_EVENT_TYPE,
    choiceType: 'issueCommands',
    player: options.issueCommands.player,
    allocation,
  };
  return event;
}
