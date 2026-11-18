import { getLegalUnitsForIssueCommand } from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  GameState,
  LegalPlayerChoiceOptionsFor,
} from '@classicalmoser/prevail-rules/domain';
import { rulesAccept } from '../../core/rulesAccept';
import type { CellClickResult } from '../../core/types/cellClickResult';
import type { SeatSelection } from '../../core/types/seatSelection';
import { buildIssueCommandSubmit } from './buildIssueCommandSubmit';
import { clickIssueLines } from './clickIssueLines';
import { clickIssueUnits } from './clickIssueUnits';
import { ensureIssueSelection } from './ensureIssueSelection';

/**
 * Whether the staged order can take nothing more: a line named by both ends
 * (§4.3.5), or as many units as the command allows, or every unit it could
 * reach when fewer stand eligible (§4.3.2).
 */
function isFull(
  options: LegalPlayerChoiceOptionsFor<'issueCommand'>,
  selection: SeatSelection,
  state: GameState,
): boolean {
  if (selection.kind !== 'issueCommand' || selection.command === undefined) {
    return false;
  }
  const { command } = selection;
  if (command.size === 'lines') {
    return selection.lineStart !== undefined && selection.selected.length > 0;
  }
  const eligible = getLegalUnitsForIssueCommand(
    command,
    options.issueCommands.player,
    state,
  ).length;
  return selection.selected.length >= Math.min(command.number, eligible);
}

/**
 * The click's result, sent at once when it fills the order: a full order has
 * nothing left to choose, so it needs no Confirm. It is sent only if the
 * rules accept it; otherwise the draft stays for the player to change.
 */
function sendWhenFull(
  result: CellClickResult,
  options: LegalPlayerChoiceOptionsFor<'issueCommand'>,
  state: GameState,
): CellClickResult {
  if (
    result.submit !== undefined ||
    !isFull(options, result.selection, state)
  ) {
    return result;
  }
  const event = buildIssueCommandSubmit(options, result.selection);
  if (event === undefined || !rulesAccept(event, state)) {
    return result;
  }
  return { selection: result.selection, submit: event };
}

/**
 * A click on a board cell while a command is being issued. The click is read
 * against the command now chosen: a units order (§4.3.2) or a lines order
 * (§4.3.3). The click that fills the order sends it. Called by
 * `handleCellClick`.
 */
export function handleIssueCommandCellClick(args: {
  coordinate: Coordinate;
  options: LegalPlayerChoiceOptionsFor<'issueCommand'>;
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
    const lines = clickIssueLines({
      coordinate,
      command,
      player,
      issueSelection,
      state,
    });
    return sendWhenFull(lines, options, state);
  }

  // A units order takes individual units up to the printed number (§4.3.2).
  const units = clickIssueUnits({
    coordinate,
    command,
    player,
    issueSelection,
    state,
  });
  return sendWhenFull(units, options, state);
}
