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

/**
 * Which screen edge holds the initiative mark for this orientation.
 * `near` is the bottom belt. Canonical play puts black there. A half turn
 * puts white there. This is layout, not a name for the side.
 */
type InitiativeEdge = 'near' | 'far';

function initiativeScreenEdge(
  initiative: PlayerSide | undefined,
  orientation: BoardOrientation,
): InitiativeEdge | undefined {
  if (initiative === undefined) {
    return undefined;
  }
  const nearSide: PlayerSide = orientation === 'halfTurn' ? 'white' : 'black';
  if (initiative === nearSide) {
    const near: InitiativeEdge = 'near';
    return near;
  }
  const far: InitiativeEdge = 'far';
  return far;
}

export {
  type BoardOrientation,
  type InitiativeEdge,
  boardOrientationForSeat,
  initiativeScreenEdge,
};
