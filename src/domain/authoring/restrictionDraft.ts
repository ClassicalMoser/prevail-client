import type { Restrictions, Trait } from '@classicalmoser/prevail-rules/domain';

/**
 * True when a select value is one of the restriction filters.
 * Traits and unit types are alternate filters, never both.
 */
// Called by the restrictions editor on a select's string value, so the control
// can hand the rules a `restrictionType` without a cast.
function isRestrictionType(
  value: string,
): value is Restrictions['restrictionType'] {
  // The three filters the rules package knows; anything else is not one.
  if (value === 'none' || value === 'trait' || value === 'unitType') {
    return true;
  }

  // The select yielded something that is not a filter.
  return false;
}

/**
 * Replace the inspiration-range cap and keep the current filter.
 * A blank authoring field is stored as -1, which means no range cap.
 */
// TODO(composition): the `-1` in the JSDoc above is `NO_INSPIRATION_RANGE`,
// which prevail-rules exports; the same literal is in `cardDraftDefaults` and
// `recoverCommandCardDraft`. Importing the constant settles all three.
function restrictionsWithInspirationRange(
  restrictions: Restrictions,
  inspirationRangeRestriction: number,
): Restrictions {
  // Only the range changes: a card's filter and its reach are set apart
  // (§4.2.7), so editing one leaves the other.
  const next: Restrictions = {
    ...restrictions,
    inspirationRangeRestriction,
  };

  // The caller gets a new restriction; the draft it was given is untouched.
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
  // The reach survives a change of filter.
  const inspirationRangeRestriction = restrictions.inspirationRangeRestriction;

  // No filter: the card reaches any unit, so both lists are dropped.
  if (restrictionType === 'none') {
    const next: Restrictions = {
      restrictionType: 'none',
      inspirationRangeRestriction,
    };

    // The caller gets an unfiltered restriction.
    return next;
  }

  // A trait filter keeps its traits if it already was one, and starts empty
  // from a unit-type filter, since the two are never both set.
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

    // The caller gets a trait-filtered restriction.
    return next;
  }

  // The remaining filter is unit types, with the same carry-over rule.
  const unitRestrictions =
    restrictions.restrictionType === 'unitType'
      ? restrictions.unitRestrictions
      : [];
  const next: Restrictions = {
    restrictionType: 'unitType',
    inspirationRangeRestriction,
    unitRestrictions,
  };

  // The caller gets a unit-type-filtered restriction.
  return next;
}

/** Append a trait that is not already required. */
// Only `restrictionsWithTrait` calls it.
function traitsIncluding(
  currentTraits: readonly Trait[],
  trait: Trait,
): Trait[] {
  // A trait is required once, so ticking it twice changes nothing.
  if (currentTraits.includes(trait)) {
    const copy = [...currentTraits];

    // The caller gets the same traits in a new list.
    return copy;
  }
  const next = [...currentTraits, trait];

  // The caller gets the traits with the new one at the end.
  return next;
}

/**
 * Add or remove one required trait.
 * A trait filter replaces any unit-type filter.
 */
// Called by the restrictions editor as the author ticks and unticks a trait.
function restrictionsWithTrait(
  restrictions: Restrictions,
  trait: Trait,
  included: boolean,
): Restrictions {
  // Ticking a trait from a unit-type filter starts a fresh trait list, since
  // a card never holds both.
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

  // The caller gets a trait filter holding the traits that are still required.
  return next;
}

/**
 * Store the unit types this command or round effect may target.
 * A unit-type filter replaces any trait filter.
 */
// Called by the restrictions editor when the author changes the unit-type picker.
function restrictionsWithUnitTypes(
  restrictions: Restrictions,
  unitRestrictions: string[],
): Restrictions {
  // Picking unit types switches the filter to them and keeps the reach.
  const next: Restrictions = {
    restrictionType: 'unitType',
    inspirationRangeRestriction: restrictions.inspirationRangeRestriction,
    unitRestrictions,
  };

  // The caller gets a unit-type filter holding the chosen unit-type ids.
  return next;
}

export {
  isRestrictionType,
  restrictionsWithFilter,
  restrictionsWithInspirationRange,
  restrictionsWithTrait,
  restrictionsWithUnitTypes,
};
