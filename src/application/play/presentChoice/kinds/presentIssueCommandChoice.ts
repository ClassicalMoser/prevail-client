import type { PlayChoicePresentation } from '@ports';
import { boardProgressHint } from '@hints';
import { textOrEmpty } from '../fill/textOrEmpty';
import type { PresentPlayChoiceArgs } from '../fill/presentPlayChoiceArgs';

/**
 * Issue-commands rail: progress of the staged orders, Confirm, Issue no
 * orders, Undo. The gates are copied onto the view; this function decides
 * none of them.
 */
function presentIssueCommandChoice(
  base: PlayChoicePresentation,
  args: PresentPlayChoiceArgs,
): PlayChoicePresentation {
  // The hint says how many units are picked of how many allowed (§4.3.2).
  const detail = textOrEmpty(
    boardProgressHint(args.selection, args.clickableUnits),
  );
  const issueCommand: PlayChoicePresentation = {
    ...base,
    detail,
    canConfirm: args.canConfirmIssue,
    canIssueNoOrders: args.canIssueNoOrders,
    canUndo: args.canUndo,
  };

  // The rail shows the progress, and the Confirm, Issue no orders and Undo
  // controls that are allowed.
  return issueCommand;
}

export { presentIssueCommandChoice };
