import type { PlayChoicePresentation } from '@ports';
import { boardProgressHint } from '@hints';
import { commandOptions } from '../fill/commandOptions';
import { textOrEmpty } from '../fill/textOrEmpty';
import type { PresentPlayChoiceArgs } from '../fill/presentPlayChoiceArgs';

/**
 * Issue-command rail: the legal commands, progress of the staged pick, confirm, done, undo.
 * `canDoneIssuing` is the gate copied onto the view. This function does not
 * decide whether issuing may end.
 */
function presentIssueCommandChoice(
  base: PlayChoicePresentation,
  args: PresentPlayChoiceArgs,
): PlayChoicePresentation {
  // The player picks which offered command to fill in (§4.3.1).
  const commands = commandOptions(args);

  // The hint says how many units are picked of how many allowed (§4.3.2).
  const detail = textOrEmpty(
    boardProgressHint(args.selection, args.clickableUnits),
  );
  const issueCommand: PlayChoicePresentation = {
    ...base,
    detail,
    commands,
    canConfirm: args.canConfirmIssue,
    canDoneIssuing: args.canDoneIssuing,
    canUndo: args.canUndo,
  };

  // The rail shows the commands, progress, and the Confirm, Done and Undo
  // controls that are allowed.
  return issueCommand;
}

export { presentIssueCommandChoice };
