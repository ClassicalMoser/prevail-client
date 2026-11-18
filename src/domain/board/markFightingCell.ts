import { getSubstepsInProgress } from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  GameState,
} from '@classicalmoser/prevail-rules/domain';

/**
 * The space where a fight is being resolved now: the melee being fought
 * (§4.4), or the space a moving unit is engaging into (§6.1). Read from the
 * rules' substeps in progress; undefined when no fight is under way.
 */
function fightCoordinate(state: GameState | undefined): Coordinate | undefined {
  // No game, no fight.
  if (state === undefined) {
    return undefined;
  }

  // The innermost fight in progress decides the space.
  for (const substep of getSubstepsInProgress(state).toReversed()) {
    if (substep.substepType === 'meleeResolution') {
      return substep.location;
    }
    if (substep.substepType === 'engagementResolution') {
      return substep.targetPlacement.coordinate;
    }
  }

  // Nothing is being fought.
  return undefined;
}

/**
 * The painted cells with the space of the fight being resolved marked
 * `fighting`, so the board wears it red while it lasts. Every other cell is
 * returned as it was.
 */
function markFightingCell<T extends object>(
  cells: Readonly<Partial<Record<string, T>>>,
  state: GameState | undefined,
): Readonly<Partial<Record<string, T & { fighting?: boolean }>>> {
  const coordinate = fightCoordinate(state);
  const cell = coordinate === undefined ? undefined : cells[coordinate];

  // No fight, or its space is not painted: the cells stand as they are.
  if (coordinate === undefined || cell === undefined) {
    return cells;
  }

  // The caller gets the cells with the fight's space marked.
  return { ...cells, [coordinate]: { ...cell, fighting: true } };
}

export { fightCoordinate, markFightingCell };
