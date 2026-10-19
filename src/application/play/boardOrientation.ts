import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';

/**
 * How a seat draws the canonical board.
 * `canonical` keeps row A at the top of the screen.
 * `halfTurn` rotates that frame 180°.
 *
 * Add a member when a seat needs another turn. Do not encode the seat here.
 */
type BoardOrientation = 'canonical' | 'halfTurn';

/**
 * White deploys on the northern rows and faces south, so that seat is turned
 * 180° and plays with its belt at the bottom of the screen.
 * Black deploys on the southern rows, which are already at the bottom.
 */
function boardOrientationForSeat(side: PlayerSide): BoardOrientation {
  if (side === 'white') {
    const turned: BoardOrientation = 'halfTurn';
    return turned;
  }
  const canonical: BoardOrientation = 'canonical';
  return canonical;
}

export { type BoardOrientation, boardOrientationForSeat };
