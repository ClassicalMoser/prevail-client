import { getPlayerUnitsOnBoard } from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import { setupUnitsByType } from './setupUnitsByType';
import type { SetupUnitTypeGroup } from './setupUnitsByType';

/**
 * One unit type in a side's army: the setup roster's row, with how many of
 * the type have been routed. Written by `reserveBySide`, or by
 * `armyGroupOfSetup` for a seat's own roster while it sets up.
 */
interface ArmyUnitTypeGroup extends SetupUnitTypeGroup {
  /** How many of this type have been routed and are gone for good (§9.3.1). */
  routed: number;
}

/** Each side's army, one group per unit type, counted against its reserve. */
type ReserveView = Record<PlayerSide, ArmyUnitTypeGroup[]>;

/**
 * A setup roster's row as an army's: nothing is routed while armies are set
 * down. Read by the seat's session for its own roster while it sets up.
 */
function armyGroupOfSetup(group: SetupUnitTypeGroup): ArmyUnitTypeGroup {
  // The row as it was, with none routed.
  return { ...group, routed: 0 };
}

/**
 * Each side's whole army as a roster: one group per unit type, with how many
 * the army holds, how many of those are still in reserve, not yet on the
 * board (§3.5), and how many are routed (§9.3.1). The units on the board and
 * the routed count as out of the reserve, so the roster stays whole once
 * every unit is down and is read as a reference to the armies. Types are in
 * name order, so a type keeps its place as its units leave the reserve.
 * Nothing is staged here; a seat's own staged placements are the setup
 * roster's. Read by the projections for the armies drawer. No state yet
 * gives two empty rosters.
 */
function reserveBySide(state: GameState | undefined): ReserveView {
  const ofSide = (side: PlayerSide): ArmyUnitTypeGroup[] => {
    // No game yet, so no army to show.
    if (state === undefined) {
      return [];
    }
    const routed = state.routedUnits.filter((unit) => unit.playerSide === side);
    const outOfReserve = [...getPlayerUnitsOnBoard(state, side), ...routed];
    const reserved = state.reservedUnits.filter(
      (unit) => unit.playerSide === side,
    );
    const withRouted = (group: SetupUnitTypeGroup): ArmyUnitTypeGroup => ({
      ...group,
      routed: routed.filter((unit) => unit.unitType.id === group.unitType.id)
        .length,
    });
    return setupUnitsByType([...reserved, ...outOfReserve], outOfReserve)
      .map((group) => withRouted(group))
      .toSorted((a, b) => a.unitType.name.localeCompare(b.unitType.name));
  };

  // Each side's roster, white's and black's.
  return { white: ofSide('white'), black: ofSide('black') };
}

// How many of a type are still in reserve and how many routed, each only
// when there are some. Both wordings of an army's row read these.
function reserveAndRouted(group: ArmyUnitTypeGroup): string[] {
  const parts: string[] = [];
  if (group.remaining > 0) {
    parts.push(`${String(group.remaining)} in reserve`);
  }
  if (group.routed > 0) {
    parts.push(`${String(group.routed)} routed`);
  }

  // The counts there are, in that order.
  return parts;
}

/**
 * What a type's card says under it in the armies drawer: how many the army
 * holds, for more than one (§3.1.4), how many are still in reserve, and how
 * many are routed, each only when there are some. Nothing for a lone unit on
 * the board.
 */
function armyGroupTally(group: ArmyUnitTypeGroup): string | undefined {
  const parts = [
    ...(group.total > 1 ? [`×${String(group.total)}`] : []),
    ...reserveAndRouted(group),
  ];

  // The parts there are, or nothing to say.
  return parts.length > 0 ? parts.join(' · ') : undefined;
}

/**
 * A type's row in words, for a reader who cannot see its card: its name, how
 * many the army holds, for more than one, and how many are in reserve and
 * routed.
 */
function armyGroupSpoken(group: ArmyUnitTypeGroup): string {
  const parts = [
    group.unitType.name,
    ...(group.total > 1 ? [`${String(group.total)} in the army`] : []),
    ...reserveAndRouted(group),
  ];

  // The name, then the counts.
  return parts.join(', ');
}

export {
  type ArmyUnitTypeGroup,
  armyGroupOfSetup,
  armyGroupSpoken,
  armyGroupTally,
  reserveBySide,
  type ReserveView,
};
