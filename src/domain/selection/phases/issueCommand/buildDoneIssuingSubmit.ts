import { PLAYER_CHOICE_EVENT_TYPE } from '@classicalmoser/prevail-rules/domain';
import type {
  IssueCommandEvent,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';

/**
 * Stop issuing: the issue-command choice with no order (§4.3.3). Whatever is
 * not issued is forfeited. The rules accept a stop whenever orders are left,
 * and when none of them can be given to anyone it is the only legal choice.
 */
export function buildDoneIssuingSubmit(
  options: LegalPlayerChoiceOptions | undefined,
): IssueCommandEvent | undefined {
  // Stopping is a choice only while orders are being issued. The rail offers
  // the button only then (`canDoneIssuing`), so this is the answer for a button
  // that should not have been pressed.
  if (options?.choiceType !== 'issueCommand') {
    return undefined;
  }

  // The player may stop after fewer orders than the card allows (§4.3.2,
  // §4.3.3).
  const stop: IssueCommandEvent = {
    eventType: PLAYER_CHOICE_EVENT_TYPE,
    choiceType: 'issueCommand',
    player: options.issueCommands.player,
    order: null,
  };
  return stop;
}
