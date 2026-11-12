import { PLAYER_CHOICE_EVENT_TYPE } from '@classicalmoser/prevail-rules/domain';
import type {
  IssueCommandEvent,
  LegalPlayerChoiceOptions,
  PlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '@application/play/selection/core/types';
import { canConfirmIssueCommand } from './canConfirmIssueCommand';

export function buildIssueCommandSubmit(
  options: LegalPlayerChoiceOptions,
  selection: SeatSelection,
): PlayerChoiceEvent | undefined {
  if (
    options.choiceType !== 'issueCommand' ||
    selection.kind !== 'issueCommand' ||
    selection.command === undefined ||
    !canConfirmIssueCommand(selection)
  ) {
    return undefined;
  }
  const units = selection.selected.map((entry) => entry.unit);
  // A line is named by its two ends alone; the rules say who stands between them.
  const first = units.at(0);
  const last = units.at(-1);
  const named: IssueCommandEvent['selection'] =
    selection.command.size === 'lines' &&
    first !== undefined &&
    last !== undefined
      ? { selectionType: 'line', ends: [first, last] }
      : { selectionType: 'units', units };
  return {
    eventType: PLAYER_CHOICE_EVENT_TYPE,
    choiceType: 'issueCommand',
    player: options.issueCommands.player,
    command: selection.command,
    selection: named,
  };
}
