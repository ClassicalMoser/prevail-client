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
  const board = createBoardCellsMemo(args);
  const choiceItemsInternal = createChoiceItemsMemo(args);
  const table = createCardTableMemo(args);
  const status = createSeatStatusMemo(args, table);
  const gates = createChoiceGatesMemo(args);
  const setup = createSetupStripMemo(args);
  const handCards = createHandCardsMemo(args, board.highlights);
  const choicePresentation = createChoicePresentationMemo({
    seat: args,
    gates,
    setup,
    choiceItems: choiceItemsInternal,
    combatContext: table.combatContext,
  });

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
