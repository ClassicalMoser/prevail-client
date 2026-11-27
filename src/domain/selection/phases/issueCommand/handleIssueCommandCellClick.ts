import type {
  Coordinate,
  GameState,
  LegalPlayerChoiceOptionsFor,
} from '@classicalmoser/prevail-rules/domain';
import { rulesAccept } from '../../core/rulesAccept';
import type { CellClickResult } from '../../core/types/cellClickResult';
import type { SeatSelection } from '../../core/types/seatSelection';
import { buildIssueCommandSubmit } from './buildIssueCommandSubmit';
import { clickIssueUnits } from './clickIssueUnits';
import { ensureIssueSelection } from './ensureIssueSelection';
import type { IssueSelection } from './issueSelection';
import { openLines, openUnits } from './openOrders';
import { pickLineEnd } from './pickLineEnd';
import { pickLineStart } from './pickLineStart';

/**
 * Whether the staged orders can take nothing more: no line half picked, and
 * the rules offer no further unit or line, as the card's number is reached or
 * nobody else is eligible (§4.3.2, §4.3.3).
 */
function isFull(
  options: LegalPlayerChoiceOptionsFor<'issueCommands'>,
  selection: IssueSelection,
  state: GameState,
): boolean {
  if (selection.lineStart !== undefined) {
    return false;
  }
  const player = options.issueCommands.player;
  const open =
    selection.command.size === 'lines'
      ? openLines(selection, player, state)
      : openUnits(selection, player, state);
  return open.next.length === 0;
}

/**
 * The click's result, sent at once when it fills the orders: full orders
 * have nothing left to choose, so they need no Confirm. They are sent only if
 * the rules accept them; otherwise the draft stays for the player to change.
 */
function sendWhenFull(
  selection: IssueSelection,
  options: LegalPlayerChoiceOptionsFor<'issueCommands'>,
  state: GameState,
): CellClickResult {
  if (!isFull(options, selection, state)) {
    return { selection };
  }
  const event = buildIssueCommandSubmit(options, selection);
  if (event === undefined || !rulesAccept(event, state)) {
    return { selection };
  }
  return { selection, submit: event };
}

/**
 * A click on a board cell while orders are being issued. The click is read
 * against the card's command: a units command (§4.3.2) or a lines command
 * (§4.3.3). The click that fills the orders sends them. Called by
 * `handleCellClick`.
 */
export function handleIssueCommandCellClick(args: {
  coordinate: Coordinate;
  options: LegalPlayerChoiceOptionsFor<'issueCommands'>;
  selection: SeatSelection;
  state: GameState;
}): CellClickResult {
  const { coordinate, options, selection, state } = args;
  // The click is read against the seat's issue draft.
  const issueSelection = ensureIssueSelection(options, selection);
  const player = options.issueCommands.player;
  const pick = { coordinate, player, issueSelection, state };

  // A units command takes individual units up to the printed number (§4.3.2).
  if (issueSelection.command.size === 'units') {
    return sendWhenFull(clickIssueUnits(pick), options, state);
  }

  // A lines command takes whole lines, each named by its two ends (§4.3.5):
  // the first click picks an end, the next the other end.
  const next =
    issueSelection.lineStart === undefined
      ? pickLineStart(pick)
      : pickLineEnd(pick);
  return sendWhenFull(next, options, state);
}
