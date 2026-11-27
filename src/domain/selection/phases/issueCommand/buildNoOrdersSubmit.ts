import { PLAYER_CHOICE_EVENT_TYPE } from '@classicalmoser/prevail-rules/domain';
import type {
  CommandAllocation,
  IssueCommandsEvent,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';

/**
 * Issue no orders: the issue-commands choice spending the card's command on
 * nobody. A units command declines (§4.3.2); a lines command forfeits every
 * line (§4.3.3). The rules accept it whenever orders are asked for.
 */
export function buildNoOrdersSubmit(
  options: LegalPlayerChoiceOptions | undefined,
): IssueCommandsEvent | undefined {
  // Declining is a choice only while orders are being issued. The rail offers
  // the button only then (`canIssueNoOrders`), so this is the answer for a
  // button that should not have been pressed.
  if (options?.choiceType !== 'issueCommands') {
    return undefined;
  }

  // The allocation of the card's own size, naming nobody.
  const allocation: CommandAllocation =
    options.issueCommands.command.size === 'lines'
      ? { allocationType: 'lines', lines: [] }
      : { allocationType: 'units', units: [] };
  const none: IssueCommandsEvent = {
    eventType: PLAYER_CHOICE_EVENT_TYPE,
    choiceType: 'issueCommands',
    player: options.issueCommands.player,
    allocation,
  };
  return none;
}
