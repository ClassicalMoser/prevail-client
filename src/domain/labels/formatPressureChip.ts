import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import { playerSideLabel } from '@gameState';

/**
 * The status chip for what the battle has cost a seat so far: units routed
 * (§9.3) and commanders defeated (§4.2.8). Total: nothing lost answers
 * `undefined`, so the table shows no chip. Caller: `seatStatusMemo`.
 */
function formatPressureChip(args: {
  /** Units routed so far; each was removed permanently (§9.3.1). */
  routedCount: number;
  /** Sides whose commander has been defeated. */
  lostCommanders: readonly PlayerSide[];
}): string | undefined {
  const parts: string[] = [];

  // Routed units are the army shrinking, which the support check (§10.4)
  // and the Morale cost (§9.3.2) make the player feel.
  if (args.routedCount > 0) {
    const routed = `${args.routedCount} routed`;
    parts.push(routed);
  }

  // A defeated commander takes every inspiration range with it (§4.2.8), so
  // the player is told which side lost theirs.
  if (args.lostCommanders.length > 0) {
    const names = args.lostCommanders.map((side) => playerSideLabel(side));
    const lost = `commanders lost: ${names.join(', ')}`;
    parts.push(lost);
  }

  // Nothing lost means nothing to show.
  if (parts.length === 0) {
    return;
  }

  // The caller gets one chip with both losses.
  const chip = parts.join(' · ');
  return chip;
}

export { formatPressureChip };
