import type { LegalSupportCategory } from '@classicalmoser/prevail-rules/domain';

/**
 * Names a unit-support category for the rail, with its budget: "Any unit ×2",
 * "Formation ×4", "Archer ×1".
 *
 * A unit type is named from a unit that matches it, because the options carry
 * the type's id and the board units carry its name. A category no unit
 * matches has nobody to name it, so it reads as "Unit".
 *
 * @param category - The summed support and the units it could cover
 * @returns The label
 */
function supportCategoryLabel(category: LegalSupportCategory): string {
  const support = category.unitSupport;
  if (support.supportType === 'generic') {
    const text = `Any unit ×${support.count}`;
    return text;
  }
  if (support.supportType === 'trait') {
    const trait =
      support.trait.charAt(0).toUpperCase() + support.trait.slice(1);
    const text = `${trait} ×${support.count}`;
    return text;
  }
  const name = category.eligibleUnits[0]?.unitType.name ?? 'Unit';
  const text = `${name} ×${support.count}`;
  return text;
}

export { supportCategoryLabel };
