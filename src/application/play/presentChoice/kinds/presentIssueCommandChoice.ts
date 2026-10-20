import type { PlayChoicePresentation } from '@ports';
import { boardProgressHint } from '@application/play/hints';
import { commandOptions } from '../fill/commandOptions';
import { textOrEmpty } from '../fill/textOrEmpty';
import type { PresentPlayChoiceArgs } from '../fill/presentPlayChoiceArgs';

/**
 * Issue-command rail: the legal commands, progress of the staged pick, confirm, done, undo.
 * `canDoneIssuing` is the rules flag copied onto the view. This function does not
 * decide whether issuing may end.
 */
function presentIssueCommandChoice(
  base: PlayChoicePresentation,
  args: PresentPlayChoiceArgs,
): PlayChoicePresentation {
  const commands = commandOptions(args);
  const detail = textOrEmpty(boardProgressHint(args.selection));
  const issueCommand: PlayChoicePresentation = {
    ...base,
    detail,
    commands,
    canConfirm: args.canConfirmIssue,
    canDoneIssuing: args.canDoneIssuing,
    canUndo: args.canUndo,
  };
  return issueCommand;
}

export { presentIssueCommandChoice };
