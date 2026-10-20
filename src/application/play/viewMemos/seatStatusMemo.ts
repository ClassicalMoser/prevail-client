import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';
import { formatPressureChip } from '../labels/formatPressureChip';
import { waitHint } from '../hints';
import type { CardTableMemo } from './cardTableMemo';
import type { SeatPlayViewMemoArgs } from './seatPlayViewMemoTypes';

/**
 * Lines that explain waiting, pressure, and a rejected choice.
 * The wait hint needs the table's remaining commands and card slots, so this
 * memo is built after {@link createCardTableMemo}.
 */
interface SeatStatusMemo {
  waitHint: Accessor<string | undefined>;
  pressure: Accessor<string | undefined>;
  choiceRejectedMessage: Accessor<string | undefined>;
}

function createSeatStatusMemo(
  args: SeatPlayViewMemoArgs,
  table: Pick<CardTableMemo, 'remainingBySide' | 'playCardSlots'>,
): SeatStatusMemo {
  const waitHintText = createMemo(() => {
    const hint = waitHint({
      options: args.legalOptions(),
      side: args.side(),
      phaseSummary: args.phaseSummary(),
      remaining: table.remainingBySide(),
      playCardSlots: table.playCardSlots(),
      outcome: args.outcome(),
    });
    return hint;
  });
  const pressure = createMemo(() => {
    const chip = formatPressureChip({
      routedCount: args.routedCount(),
      lostCommanders: args.lostCommanders(),
    });
    return chip;
  });
  const choiceRejectedMessage = createMemo(() => {
    const rejection = args.choiceRejected();
    if (rejection === undefined) {
      return;
    }
    const message = rejection.errorReason;
    return message;
  });

  const memo: SeatStatusMemo = {
    waitHint: waitHintText,
    pressure,
    choiceRejectedMessage,
  };
  return memo;
}

export { createSeatStatusMemo };
export type { SeatStatusMemo };
