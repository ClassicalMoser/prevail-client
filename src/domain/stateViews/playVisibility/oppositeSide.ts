import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';

/**
 * The other seat.
 * The rules package has exactly two sides, `white` and `black`. Callers use this
 * when a snapshot stores "first player" and "second player" and the view needs
 * the seat that is not the one already in hand. This is not a display theme.
 * Read by `remainingCommandsBySide` to find the second player, and by `waitHint`
 * to name the seat being waited on.
 */
function oppositeSide(side: PlayerSide): PlayerSide {
  // Two sides only: the other of white is black.
  if (side === 'white') {
    return 'black';
  }

  // Anything else is black, whose opponent is white.
  return 'white';
}

export { oppositeSide };
