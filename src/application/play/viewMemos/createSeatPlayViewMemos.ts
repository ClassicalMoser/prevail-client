import { createBoardCellsMemo } from './boardCellsMemo';
import { createCardTableMemo } from './cardTableMemo';
import { createChoiceGatesMemo } from './choiceGatesMemo';
import { createChoiceItemsMemo } from './choiceItemsMemo';
import { createChoicePresentationMemo } from './choicePresentationMemo';
import { createHandCardsMemo } from './handCardsMemo';
import { createSeatStatusMemo } from './seatStatusMemo';
import type {
  SeatPlayViewMemoArgs,
  SeatPlayViewMemos,
} from './seatPlayViewMemoTypes';
import { createSetupStripMemo } from './setupStripMemo';

/**
 * Every derived play view for one seat session.
 * Each helper owns one cluster (board, gates, setup, hand, table, status, rail).
 * Order matters only where a later memo reads an earlier one during creation:
 * the hand reads highlights, status reads the table, the rail reads the gates.
 */
function createSeatPlayViewMemos(
  args: SeatPlayViewMemoArgs,
): SeatPlayViewMemos {
  // The board comes first: the hand shares its highlights.
  const board = createBoardCellsMemo(args);
  const choiceItemsInternal = createChoiceItemsMemo(args);
  // The table readouts do not depend on the draft; the wait hint reads them.
  const table = createCardTableMemo(args);
  const status = createSeatStatusMemo(args, table);
  // Which rail buttons are enabled, decided once so the rail only copies them.
  const gates = createChoiceGatesMemo(args);
  const setup = createSetupStripMemo(args);
  const handCards = createHandCardsMemo(args, board.highlights);
  // The rail comes last: it reads the gates, the setup roster, the list items
  // and the melee.
  const choicePresentation = createChoicePresentationMemo({
    seat: args,
    gates,
    setup,
    choiceItems: choiceItemsInternal,
    combatContext: table.combatContext,
  });

  // The page reads these accessors; the memos hold no signal and write nothing.
  const memos: SeatPlayViewMemos = {
    boardCells: board.boardCells,
    choicePresentation,
    choiceItemsInternal,
    setupUnitGroups: setup.setupUnitGroups,
    setupUnitPicks: setup.setupUnitPicks,
    handCards,
    showSetupStrip: setup.showSetupStrip,
    remainingCommandsView: table.remainingCommandsView,
    waitHint: status.waitHint,
    pressure: status.pressure,
    canRefuseCommit: gates.canRefuseCommit,
    canDoneIssuing: gates.canDoneIssuing,
    canConfirmIssue: gates.canConfirmIssue,
    canConfirmPerformRanged: gates.canConfirmPerformRanged,
    canConfirmAssignUnitSupport: gates.canConfirmAssignUnitSupport,
    canUndo: gates.canUndo,
    canRetry: gates.canRetry,
    playCardSlots: table.playCardSlots,
    issuedCommands: table.issuedCommands,
    cardEconomy: table.cardEconomy,
    combatContext: table.combatContext,
    choiceRejectedMessage: status.choiceRejectedMessage,
  };
  return memos;
}

export { createSeatPlayViewMemos };
export type { SeatPlayViewMemoArgs, SeatPlayViewMemos };
