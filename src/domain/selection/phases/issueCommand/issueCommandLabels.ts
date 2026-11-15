import type {
  Command,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import { formatCommandLabel } from '@stateViews';

/**
 * The words for the command buttons, one per offered command, with the
 * command itself kept for `selectIssueCommand`. Empty unless the choice is
 * issue-command. A reader, not a gate: `choicePresentationMemo` asks it for
 * every choice, so absence is the ordinary answer when no command is owed.
 */
export function issueCommandLabels(
  options: LegalPlayerChoiceOptions | undefined,
): { index: number; label: string; command: Command }[] {
  // Any other choice has no command buttons. This is a fair answer rather than
  // a second guard: the presentation memo asks for every choice, not only when
  // one is owed.
  if (options === undefined || options.choiceType !== 'issueCommand') {
    return [];
  }

  // One button per offered command, worded for the player; the index is how a
  // click names it.
  return options.issueCommands.commands.map((command, index) => ({
    index,
    command,
    label: formatCommandLabel(command),
  }));
}
