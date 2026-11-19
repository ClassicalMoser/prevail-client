import { getPlayerUnitsOnBoard } from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import { setupUnitsByType } from './setupUnitsByType';
import type { SetupUnitTypeGroup } from './setupUnitsByType';

/** Each side's army, one group per unit type, counted against its reserve. */
type ReserveView = Record<PlayerSide, SetupUnitTypeGroup[]>;

/**
 * Each side's whole army as a roster: one group per unit type, with how many
 * the army holds and how many of those are still in reserve, not yet on the
 * board (§3.5). The units on the board and the routed count as out of the
 * reserve, so the roster stays whole once every unit is down and is read as a
 * reference to the armies. Types are in name order, so a type keeps its place
 * as its units leave the reserve. Nothing is staged here; a seat's own staged
 * placements are the setup roster's. Read by the projections for the reserve
 * drawer. No state yet gives two empty rosters.
 */
function reserveBySide(state: GameState | undefined): ReserveView {
  const ofSide = (side: PlayerSide): SetupUnitTypeGroup[] => {
    // No game yet, so no army to show.
    if (state === undefined) {
      return [];
    }
    const outOfReserve = [
      ...getPlayerUnitsOnBoard(state, side),
      ...state.routedUnits.filter((unit) => unit.playerSide === side),
    ];
    const reserved = state.reservedUnits.filter(
      (unit) => unit.playerSide === side,
    );
    return setupUnitsByType(
      [...reserved, ...outOfReserve],
      outOfReserve,
    ).toSorted((a, b) => a.unitType.name.localeCompare(b.unitType.name));
  };

  // Each side's roster, white's and black's.
  return { white: ofSide('white'), black: ofSide('black') };
}

export { reserveBySide, type ReserveView };
