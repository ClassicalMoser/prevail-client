import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';

/**
 * The other seat.
 * The rules package has exactly two sides, `white` and `black`. Callers use this
 * when a snapshot stores "first player" and "second player" and the view needs
 * the seat that is not the one already in hand. This is not a display theme.
 */
function oppositeSide(side: PlayerSide): PlayerSide {
  if (side === 'white') {
    return 'black';
  }
  return 'white';
}

export { oppositeSide };
