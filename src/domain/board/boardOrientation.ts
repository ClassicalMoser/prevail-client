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
  // The white seat sits at the northern edge and is turned, so its own
  // units are near it at the bottom of its screen like the other seat's.
  if (side === 'white') {
    const turned: BoardOrientation = 'halfTurn';
    return turned;
  }

  // The black seat already sees its own belt at the bottom.
  const canonical: BoardOrientation = 'canonical';
  return canonical;
}

/**
 * Which screen edge holds the initiative mark for this orientation.
 * `near` is the bottom belt. Canonical play puts black there. A half turn
 * puts white there. This is layout, not a name for the side.
 */
type InitiativeEdge = 'near' | 'far';

/**
 * Where on screen the initiative mark sits: the near belt or the far belt.
 * Answers undefined when no one holds initiative (before the first round).
 * Read by `PlayPage` with the seat's orientation, and by `BotVsBotPage` with
 * the canonical one.
 */
function initiativeScreenEdge(
  initiative: PlayerSide | undefined,
  orientation: BoardOrientation,
): InitiativeEdge | undefined {
  // No initiative is held yet, so there is no mark to place.
  if (initiative === undefined) {
    return undefined;
  }

  // The bottom belt belongs to whichever side the orientation puts there.
  const nearSide: PlayerSide = orientation === 'halfTurn' ? 'white' : 'black';

  // The first player (§4.1.5) sits at the viewer's near edge.
  if (initiative === nearSide) {
    const near: InitiativeEdge = 'near';
    return near;
  }

  // The other side holds initiative: the mark sits at the far belt.
  const far: InitiativeEdge = 'far';
  return far;
}

export {
  type BoardOrientation,
  type InitiativeEdge,
  boardOrientationForSeat,
  initiativeScreenEdge,
};
