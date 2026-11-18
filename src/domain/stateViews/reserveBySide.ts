import type {
  PlayerSide,
  UnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import { setupUnitsByType } from './setupUnitsByType';
import type { SetupUnitTypeGroup } from './setupUnitsByType';

/** Each side's reserve, one group per unit type. */
type ReserveView = Record<PlayerSide, SetupUnitTypeGroup[]>;

/**
 * The units in reserve, the units not yet on the board (§3.5), as each side's
 * roster: one group per unit type, with how many are left. Nothing is staged
 * here, so every unit counts as remaining; a seat's own staged placements are
 * the setup roster's, not this. Read by the projections for the reserve
 * drawer. No units, or no state yet, gives two empty rosters.
 */
function reserveBySide(
  units: readonly UnitInstance[] | undefined,
): ReserveView {
  const all = units ?? [];
  const ofSide = (side: PlayerSide): SetupUnitTypeGroup[] =>
    setupUnitsByType(
      all.filter((unit) => unit.playerSide === side),
      [],
    );

  // Each side's roster, white's and black's.
  return { white: ofSide('white'), black: ofSide('black') };
}

export { reserveBySide, type ReserveView };
