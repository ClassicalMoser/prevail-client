import { getPlayerUnitsOnBoard } from '@classicalmoser/prevail-rules/domain';
import type { GameState } from '@classicalmoser/prevail-rules/domain';

/**
 * Every unit type in the game by id, to its name: the units on the board for
 * both sides, in reserve and routed. A card that names unit types (a
 * restriction, a support) is read with these names. A game not yet arrived has
 * none.
 *
 * @param state - The game, if one has arrived
 * @returns Each unit type's id, to its name
 */
function unitNamesInGame(
  state: GameState | undefined,
): ReadonlyMap<string, string> {
  const names = new Map<string, string>();

  // No game yet, so no unit to name.
  if (state === undefined) {
    return names;
  }
  const units = [
    ...getPlayerUnitsOnBoard(state, 'white'),
    ...getPlayerUnitsOnBoard(state, 'black'),
    ...state.reservedUnits,
    ...state.routedUnits,
  ];
  for (const { unitType } of units) {
    names.set(unitType.id, unitType.name);
  }

  // The caller gets every unit type this game holds, by name.
  return names;
}

export { unitNamesInGame };
