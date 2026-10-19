import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';

/**
 * Who holds initiative, from this seat.
 * Empty until the round has a side.
 */
function initiativeForSeat(
  initiative: PlayerSide | undefined,
  humanSide: PlayerSide,
): string {
  if (initiative === undefined) {
    return '';
  }
  if (initiative === humanSide) {
    const yours = 'You have initiative';
    return yours;
  }
  const theirs = 'Opponent has initiative';
  return theirs;
}

export { initiativeForSeat };
