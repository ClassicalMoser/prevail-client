import type { SeatPlayActionsDeps } from './types';

/**
 * The player went back to the draft, so the seat stops waiting on the last
 * choice: a fresh click on the board or the hand is the player's answer.
 */
export function unlockDraft(deps: SeatPlayActionsDeps): void {
  // A choice in flight would otherwise leave every control dead; this is the
  // way back to the draft. See the TODO(wrong) at each caller on what it
  // costs a one-click choice.
  deps.submission.release();
}
