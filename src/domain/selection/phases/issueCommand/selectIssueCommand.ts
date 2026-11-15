import {
  getLegalLines,
  getLegalUnitsForIssueCommand,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Command,
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import { emptySelection } from '@selection/core/emptySelection';
import type { SeatSelection } from '@selection/core/types/seatSelection';
import { lineEndCoordinates } from './lineEnds';

/**
 * The draft for filling in one offered command: nothing picked, and the cells
 * the first click may take lit (units the command may reach, or the ends of a
 * legal line). Called by `issueCommandActions.onSelectIssueCommand` when the
 * player picks a command button, and by the reset and ensure paths for the
 * first offer.
 */
export function selectIssueCommand(
  options: LegalPlayerChoiceOptions,
  command: Command,
  state: GameState,
): SeatSelection {
  // TODO(wrong): a soft guard behind a gate another layer owns. `issueCommandLabels` is empty unless the choice is issue-command, so the only caller that hands over a command always holds issue-command options. A question that should not be asked throws (DESIGN, "Faults and absence"), and an empty draft here would wipe the player's picks without a word. Settle by narrowing the parameter to the issue-command options, which removes the branch.
  if (options.choiceType !== 'issueCommand') {
    return emptySelection();
  }
  const player = options.issueCommands.player;
  // A lines order starts at the end of a line the rules list; a units order at any eligible unit.
  const legalUnitCoordinates =
    command.size === 'lines'
      ? lineEndCoordinates(getLegalLines(command, player, state))
      : getLegalUnitsForIssueCommand(command, player, state).map(
          (u) => u.placement.coordinate,
        );
  // A new command starts with no picks and the first-click cells lit.
  return {
    kind: 'issueCommand',
    command,
    selected: [],
    lineStart: undefined,
    legalUnitCoordinates,
  };
}
