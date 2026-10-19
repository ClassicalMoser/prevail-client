import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';

/** Which edge of the seat's board carries the initiative mark. */
type InitiativeEdge = 'you' | 'opponent';

/**
 * Your belt is the near edge. The opponent's belt is the far edge.
 * Undefined until the round has a side.
 */
function initiativeEdgeForSeat(
  initiative: PlayerSide | undefined,
  humanSide: PlayerSide,
): InitiativeEdge | undefined {
  if (initiative === undefined) {
    return undefined;
  }
  if (initiative === humanSide) {
    const near: InitiativeEdge = 'you';
    return near;
  }
  const far: InitiativeEdge = 'opponent';
  return far;
}

export { type InitiativeEdge, initiativeEdgeForSeat };
