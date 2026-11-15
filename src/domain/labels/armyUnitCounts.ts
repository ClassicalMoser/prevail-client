import type { Army } from '@classicalmoser/prevail-rules/domain';

/**
 * What an army holds, by unit, in its roster order: "Velites ×4 · Hastati ×2".
 * Empty for an army with no units.
 */
// Called by the armies page under each army's name. The page shows the line
// only when it is not empty.
function armyUnitCounts(army: Army): string {
  // The roster reads as one line, one entry per unit type, so a player sees
  // what an army fields without opening it (§3.1).
  const counts = army.units
    .map((unit) => `${unit.unitType.name} ×${unit.count}`)
    .join(' · ');

  // The caller gets the roster line; an army with no units gets an empty one.
  return counts;
}

export { armyUnitCounts };
