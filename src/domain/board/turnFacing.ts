import {
  getAdjacentFacings,
  getLeftFacing,
  getRightFacing,
} from '@classicalmoser/prevail-rules/domain';
import type { UnitFacing } from '@classicalmoser/prevail-rules/domain';

/** Which way a turn goes, as seen from above the board. */
type FacingTurn = 'clockwise' | 'anticlockwise';

// One eighth of a turn: the neighbour of `facing` that also neighbours the
// quarter turn the same way, so the step comes from the rules' own compass.
function eighthTurn(facing: UnitFacing, way: FacingTurn): UnitFacing {
  const quarter =
    way === 'clockwise' ? getRightFacing(facing) : getLeftFacing(facing);
  const besideQuarter = getAdjacentFacings(quarter);
  const step = [...getAdjacentFacings(facing)].find((next) =>
    besideQuarter.has(next),
  );

  // Every facing has one neighbour on each side, so the step is always found.
  return step ?? facing;
}

/**
 * The next legal facing from `from`, turning one way round the compass, for
 * the facing picker's Q and E keys. With no facing yet, the turn starts at
 * north and north itself counts. A half-turned board keeps the sense of the
 * turn, so clockwise on screen is clockwise on the board. Undefined when no
 * facing is legal.
 */
function turnFacing(
  from: UnitFacing | undefined,
  way: FacingTurn,
  legal: readonly UnitFacing[],
): UnitFacing | undefined {
  if (from === undefined && legal.includes('north')) {
    return 'north';
  }
  // Eight steps go all the way round, back to the start.
  let facing = from ?? 'north';
  for (let step = 0; step < 8; step += 1) {
    facing = eighthTurn(facing, way);
    if (legal.includes(facing)) {
      return facing;
    }
  }

  // No facing on the compass is legal.
  return undefined;
}

export { type FacingTurn, turnFacing };
