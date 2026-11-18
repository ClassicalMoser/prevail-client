import { findExpectedEvent } from '@classicalmoser/prevail-rules/domain';
import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';
import { formatPressureChip } from '@labels';
import { rejectionNotice, waitHint } from '@hints';
import type { CardTableMemo } from './cardTableMemo';
import type { SeatPlayViewMemoArgs } from './seatPlayViewMemoTypes';

/**
 * Lines that explain waiting, pressure, and a rejected choice.
 * The wait hint needs the table's remaining commands, so this memo is built
 * after {@link createCardTableMemo}.
 */
interface SeatStatusMemo {
  /** What the seat is waiting for; `undefined` when it is not waiting. */
  waitHint: Accessor<string | undefined>;
  /**
   * Units routed and commanders lost, as one chip; `undefined` when nothing is
   * lost.
   */
  pressure: Accessor<string | undefined>;
  /** The notice that the server refused the last choice, with its reason. */
  choiceRejectedMessage: Accessor<string | undefined>;
}

/**
 * Builds the status lines; takes the table readouts it needs, and nothing else
 * from them.
 */
function createSeatStatusMemo(
  args: SeatPlayViewMemoArgs,
  table: Pick<CardTableMemo, 'remainingBySide'>,
): SeatStatusMemo {
  // When no choice is owed to this seat, the hint says what it waits for and
  // whose move it is.
  const waitHintText = createMemo(() => {
    const state = args.gameState();
    const hint = waitHint({
      options: args.legalOptions(),
      side: args.side(),
      phaseState: state?.currentRoundState.currentPhaseState,
      expected: state === undefined ? undefined : findExpectedEvent(state),
      remaining: table.remainingBySide(),
      outcome: args.outcome(),
    });
    return hint;
  });
  // The chip tells the player what the battle has cost: routed units (§9.3) and
  // lost commanders (§4.2.8).
  const pressure = createMemo(() => {
    const chip = formatPressureChip({
      routedCount: args.routedCount(),
      lostCommanders: args.lostCommanders(),
    });
    return chip;
  });
  const choiceRejectedMessage = createMemo(() => {
    const rejection = args.choiceRejected();

    // The server accepted the last choice, or none has been sent: no notice.
    if (rejection === undefined) {
      return;
    }
    const notice = rejectionNotice(rejection.errorReason);

    // The finished notice, with the server's own reason, so the player knows
    // what to fix.
    return notice;
  });

  // The page shows these lines beside the table.
  const memo: SeatStatusMemo = {
    waitHint: waitHintText,
    pressure,
    choiceRejectedMessage,
  };
  return memo;
}

export { createSeatStatusMemo };
export type { SeatStatusMemo };
