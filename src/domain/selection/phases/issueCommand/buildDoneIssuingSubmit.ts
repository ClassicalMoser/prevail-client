import { PLAYER_CHOICE_EVENT_TYPE } from '@classicalmoser/prevail-rules/domain';
import type {
  LegalPlayerChoiceOptions,
  PlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';

/**
 * Forfeit remaining issue-command slots.
 * Works for voluntary done while `issueCommand` is expected, and for the
 * forced `doneIssuingCommands` choice when no slot is issuable.
 */
export function buildDoneIssuingSubmit(
  options: LegalPlayerChoiceOptions | undefined,
): PlayerChoiceEvent | undefined {
  // No choice is owed, so there is nothing to forfeit.
  if (options === undefined) {
    return undefined;
  }

  // The rules forced the stop: no remaining order can be given to anyone
  // (§4.3.3), and their single listed event is the one to send.
  if (options.choiceType === 'doneIssuingCommands') {
    return options.events[0];
  }

  // The player may stop after fewer orders than the card allows (§4.3.2,
  // §4.3.3); what is not issued is forfeited.
  if (options.choiceType === 'issueCommand' && options.canDoneIssuing) {
    return {
      eventType: PLAYER_CHOICE_EVENT_TYPE,
      choiceType: 'doneIssuingCommands',
      player: options.issueCommands.player,
    };
  }

  // Stopping is not offered now, so there is no event. The rail offers the
  // button only when `canDoneIssuing` holds, so this is the answer for a button
  // that should not have been pressed.
  return undefined;
}
