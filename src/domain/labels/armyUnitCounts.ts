import type { Army } from '@classicalmoser/prevail-rules/domain';

/**
 * What an army holds, by unit, in its roster order: "Velites ×4 · Hastati ×2".
 * Empty for an army with no units.
 */
function armyUnitCounts(army: Army): string {
  const counts = army.units
    .map((unit) => `${unit.unitType.name} ×${unit.count}`)
    .join(' · ');
  return counts;
}

export { armyUnitCounts };
