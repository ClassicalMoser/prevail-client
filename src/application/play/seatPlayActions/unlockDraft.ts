import type { SeatPlayActionsDeps } from './types';

/**
 * The player went back to the draft, so the seat stops waiting on the last
 * choice: a fresh click on the board or the hand is the player's answer.
 */
export function unlockDraft(deps: SeatPlayActionsDeps): void {
  deps.submission.release();
}
