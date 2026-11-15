import type { LegalSupportCategory } from '@classicalmoser/prevail-rules/domain';

/**
 * Names a unit-support category for the rail, with its budget: "Any unit ×2",
 * "Formation ×4", "Archer ×1".
 *
 * A unit type is named from a unit that matches it, because the options carry
 * the type's id and the board units carry its name. A category no unit
 * matches has nobody to name it, so it reads as "Unit".
 *
 * Total for a category; every `supportType` is read. Caller:
 * `presentSupportChoice`, one label per option the support rail offers
 * (§10.4: each card's support covers certain units).
 *
 * TODO(composition): the rules package has `getUnitSupportLabel`, which
 * answers the same question as a debug string (`trait:formation:4`) for a
 * refusal. Compared: that one is machine-shaped and keys by `unitTypeId`;
 * this one is for the player. Not a duplicate, but two vocabularies for one
 * thing.
 *
 * @param category - The summed support and the units it could cover
 * @returns The label
 */
function supportCategoryLabel(category: LegalSupportCategory): string {
  const support = category.unitSupport;

  // Generic support covers any unit, so it is named for that.
  if (support.supportType === 'generic') {
    const text = `Any unit ×${support.count}`;

    // The caller gets "Any unit ×2": how many units it can hold, of any kind.
    return text;
  }

  // Trait support covers units of one trait; the trait's name, capitalised,
  // tells the player which units may take it.
  if (support.supportType === 'trait') {
    const trait =
      support.trait.charAt(0).toUpperCase() + support.trait.slice(1);
    const text = `${trait} ×${support.count}`;

    // The caller gets "Formation ×4".
    return text;
  }

  // Unit-type support covers one named type; the name comes from a unit that
  // matches, since the option carries only the type's id.
  // TODO(wrong): a category no unit matches reads "Unit", a plausible word
  // for a fault. The category is offered because some unit may take it, so
  // an empty `eligibleUnits` should throw rather than be named.
  const name = category.eligibleUnits[0]?.unitType.name ?? 'Unit';
  const text = `${name} ×${support.count}`;

  // The caller gets "Archer ×1".
  return text;
}

export { supportCategoryLabel };
