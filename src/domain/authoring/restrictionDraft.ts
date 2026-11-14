import type { Restrictions, Trait } from '@classicalmoser/prevail-rules/domain';

/**
 * True when a select value is one of the restriction filters.
 * Traits and unit types are alternate filters, never both.
 */
function isRestrictionType(
  value: string,
): value is Restrictions['restrictionType'] {
  if (value === 'none' || value === 'trait' || value === 'unitType') {
    return true;
  }
  return false;
}

/**
 * Replace the inspiration-range cap and keep the current filter.
 * A blank authoring field is stored as -1, which means no range cap.
 */
function restrictionsWithInspirationRange(
  restrictions: Restrictions,
  inspirationRangeRestriction: number,
): Restrictions {
  const next: Restrictions = {
    ...restrictions,
    inspirationRangeRestriction,
  };
  return next;
}

/**
 * Switch the filter without mixing traits and unit types.
 * The other filter's list is dropped. An unchanged filter keeps its list.
 * Inspiration range is kept either way.
 */
function restrictionsWithFilter(
  restrictions: Restrictions,
  restrictionType: Restrictions['restrictionType'],
): Restrictions {
  const inspirationRangeRestriction = restrictions.inspirationRangeRestriction;

  if (restrictionType === 'none') {
    const next: Restrictions = {
      restrictionType: 'none',
      inspirationRangeRestriction,
    };
    return next;
  }

  if (restrictionType === 'trait') {
    const traitRestrictions =
      restrictions.restrictionType === 'trait'
        ? restrictions.traitRestrictions
        : [];
    const next: Restrictions = {
      restrictionType: 'trait',
      inspirationRangeRestriction,
      traitRestrictions,
    };
    return next;
  }

  const unitRestrictions =
    restrictions.restrictionType === 'unitType'
      ? restrictions.unitRestrictions
      : [];
  const next: Restrictions = {
    restrictionType: 'unitType',
    inspirationRangeRestriction,
    unitRestrictions,
  };
  return next;
}

/** Append a trait that is not already required. */
function traitsIncluding(
  currentTraits: readonly Trait[],
  trait: Trait,
): Trait[] {
  if (currentTraits.includes(trait)) {
    const copy = [...currentTraits];
    return copy;
  }
  const next = [...currentTraits, trait];
  return next;
}

/**
 * Add or remove one required trait.
 * A trait filter replaces any unit-type filter.
 */
function restrictionsWithTrait(
  restrictions: Restrictions,
  trait: Trait,
  included: boolean,
): Restrictions {
  const currentTraits =
    restrictions.restrictionType === 'trait'
      ? restrictions.traitRestrictions
      : [];
  const traitRestrictions = included
    ? traitsIncluding(currentTraits, trait)
    : currentTraits.filter((currentTrait) => currentTrait !== trait);
  const next: Restrictions = {
    restrictionType: 'trait',
    inspirationRangeRestriction: restrictions.inspirationRangeRestriction,
    traitRestrictions,
  };
  return next;
}

/**
 * Store the unit types this command or round effect may target.
 * A unit-type filter replaces any trait filter.
 */
function restrictionsWithUnitTypes(
  restrictions: Restrictions,
  unitRestrictions: string[],
): Restrictions {
  const next: Restrictions = {
    restrictionType: 'unitType',
    inspirationRangeRestriction: restrictions.inspirationRangeRestriction,
    unitRestrictions,
  };
  return next;
}

export {
  isRestrictionType,
  restrictionsWithFilter,
  restrictionsWithInspirationRange,
  restrictionsWithTrait,
  restrictionsWithUnitTypes,
};
