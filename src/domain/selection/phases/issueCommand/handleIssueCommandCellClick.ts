import type {
  Coordinate,
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type { CellClickResult } from '@selection/core/types/cellClickResult';
import type { SeatSelection } from '@selection/core/types/seatSelection';
import { clickIssueLines } from './clickIssueLines';
import { clickIssueUnits } from './clickIssueUnits';
import { ensureIssueSelection } from './ensureIssueSelection';

/**
 * A click on a board cell while a command is being issued. The click is read
 * against the command now chosen: a units order (§4.3.2) or a lines order
 * (§4.3.3). Called by `handleCellClick`.
 */
export function handleIssueCommandCellClick(args: {
  coordinate: Coordinate;
  options: Extract<LegalPlayerChoiceOptions, { choiceType: 'issueCommand' }>;
  selection: SeatSelection;
  state: GameState;
}): CellClickResult {
  const { coordinate, options, selection, state } = args;
  // The click is read against a draft that names the command being issued.
  const issueSelection = ensureIssueSelection(options, selection, state);
  const command = issueSelection.command;

  // No command to order with, so the click has no meaning and the draft stays.
  if (command === undefined) {
    return { selection: issueSelection };
  }
  const player = options.issueCommands.player;

  // A lines order is aimed at one line, by its two ends (§4.3.3).
  if (command.size === 'lines') {
    return clickIssueLines({
      coordinate,
      command,
      player,
      issueSelection,
      state,
    });
  }

  // A units order takes individual units up to the printed number (§4.3.2).
  return clickIssueUnits({
    coordinate,
    command,
    player,
    issueSelection,
    state,
  });
}
