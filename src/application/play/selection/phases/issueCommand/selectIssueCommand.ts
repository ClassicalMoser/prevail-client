import {
  getLegalLines,
  getLegalUnitsForIssueCommand,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Command,
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import { emptySelection } from '@application/play/selection/core/emptySelection';
import type { SeatSelection } from '@application/play/selection/core/types';
import { lineEndCoordinates } from './lineEnds';

export function selectIssueCommand(
  options: LegalPlayerChoiceOptions,
  command: Command,
  state: GameState,
): SeatSelection {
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
  return {
    kind: 'issueCommand',
    command,
    selected: [],
    lineStart: undefined,
    legalUnitCoordinates,
  };
}
