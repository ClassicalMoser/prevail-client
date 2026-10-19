import type {
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import { emptySelection } from '../core/emptySelection';
import type { SeatSelection } from '../core/types';
import {
  initialIssueCommandSelection,
  selectIssueCommand,
} from '../phases/issueCommand';
import { selectionForOptions } from './selectionForOptions';

/** Drop the draft and rebuild the default selection for the current options. */
export function resetStagedSelection(
  options?: LegalPlayerChoiceOptions,
  state?: GameState,
): SeatSelection {
  if (options === undefined) {
    return emptySelection();
  }
  if (options.choiceType === 'issueCommand' && state !== undefined) {
    const offered = options.issueCommands.commands[0];
    if (offered !== undefined) {
      return selectIssueCommand(options, offered, state);
    }
    return initialIssueCommandSelection();
  }
  return selectionForOptions(options);
}
