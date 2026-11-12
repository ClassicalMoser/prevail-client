import {
  findRetreatState,
  findRearwardSpace,
} from '@classicalmoser/prevail-rules/domain';
import type {
  ChooseRetreatOptionEvent,
  Coordinate,
  GameState,
  MoveDelta,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';

const compass: readonly UnitFacing[] = [
  'north',
  'northEast',
  'east',
  'southEast',
  'south',
  'southWest',
  'west',
  'northWest',
];

const turnSteps: Record<Exclude<MoveDelta, 'step'>, number> = {
  turnAbout: 4,
  turnLeft: -1,
  turnRight: 1,
};

/**
 * The space a retreat path leaves its unit on (§9.1.3). A retreat event is its
 * path alone, so the board reads the end from the retreating unit's start.
 * Stopgap: the rules own this walk (`getPlacementAfterPath`) but do not export
 * it; replace this with that when they do.
 */
export function retreatDestination(
  state: GameState,
  event: ChooseRetreatOptionEvent,
): Coordinate | undefined {
  const start = findRetreatState(state, event.player)?.retreatingUnit.placement;
  if (start === undefined) {
    return undefined;
  }
  let { coordinate, facing } = start;
  for (const delta of event.path) {
    if (delta === 'step') {
      // A retreat steps backward along the current facing.
      const next = findRearwardSpace(state.boardState, coordinate, facing);
      if (next === undefined) {
        return undefined;
      }
      coordinate = next;
      continue;
    }
    const index = compass.indexOf(facing) + turnSteps[delta];
    const turned = compass[(index + compass.length) % compass.length];
    if (turned === undefined) {
      return undefined;
    }
    facing = turned;
  }
  return coordinate;
}
