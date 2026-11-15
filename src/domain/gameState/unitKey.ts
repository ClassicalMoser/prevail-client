import type { UnitInstance } from '@classicalmoser/prevail-rules/domain';

/**
 * A string that names one unit instance: side, unit type id, instance number.
 * Callers: the setup, support, ranged and issue-command selections compare
 * units by it, and the board marks commanded units with it. Total.
 *
 * TODO(composition): this is an identity for a unit, not a reading of state;
 * it fits the `@selection` or rules vocabulary better than `gameState`.
 * Compared: prevail-rules has no unit key (searched `unitKey`, `sameUnit`,
 * `isSameUnit`); a gap there, or a home in `stateViews`, would settle it.
 */
export const unitKey = (unit: UnitInstance): string =>
  // Two copies of one unit type on a side differ only by instance number, so
  // all three parts name the unit.
  `${unit.playerSide}:${unit.unitType.id}:${unit.instanceNumber}`;
