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
  // TODO(misleading): the header says the rules do not export this walk. `findPlacementAfterPath(board, start, path, 'retreat')` is exported from the rules domain and does it, with `getTurnedFacing` for the turns; this compass and `turnSteps` repeat it. Settle by calling it (it answers `undefined` off the board, as here) and deleting the table.
  // The path is walked from where the retreating unit stands; with no retreat
  // in progress there is no start and no ending.
  const start = findRetreatState(state, event.player)?.retreatingUnit.placement;
  if (start === undefined) {
    return undefined;
  }
  let { coordinate, facing } = start;

  // A retreat is steps back and turns of 45° or about (§9.1.4); each moves the
  // unit along its facing or changes it.
  for (const delta of event.path) {
    if (delta === 'step') {
      // A retreat steps backward along the current facing.
      const next = findRearwardSpace(state.boardState, coordinate, facing);
      // A step off the board ends nowhere.
      if (next === undefined) {
        return undefined;
      }
      coordinate = next;
      continue;
    }

    // A turn shifts the facing around the compass.
    const index = compass.indexOf(facing) + turnSteps[delta];
    const turned = compass[(index + compass.length) % compass.length];
    if (turned === undefined) {
      return undefined;
    }
    facing = turned;
  }

  // The space the retreat leaves the unit on, as a cell to light or name.
  return coordinate;
}
