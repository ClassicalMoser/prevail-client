import {
  findPlacementAfterPath,
  findRetreatState,
  getPositionOfUnit,
} from '@classicalmoser/prevail-rules/domain';
import type {
  ChooseRetreatOptionEvent,
  Coordinate,
  GameState,
} from '@classicalmoser/prevail-rules/domain';

/**
 * The space a retreat path leaves its unit on (§9.1.3). A retreat event is its
 * path alone, so the board reads the end from the retreating unit's start,
 * walked by the rules. Undefined when no retreat is in progress or the path
 * leaves the board.
 */
export function retreatDestination(
  state: GameState,
  event: ChooseRetreatOptionEvent,
): Coordinate | undefined {
  // The path is walked from where the retreating unit stands; with no retreat
  // in progress there is no start and no ending.
  const retreat = findRetreatState(state, event.player);
  if (retreat === undefined) {
    return undefined;
  }
  const start = getPositionOfUnit(state, retreat.retreatingUnit);

  // A retreat steps backward along the unit's facing (§9.1.4).
  const ending = findPlacementAfterPath(
    state.boardState,
    start,
    event.path,
    'retreat',
  );
  // The space the retreat leaves the unit on, as a cell to light or name.
  return ending?.coordinate;
}
