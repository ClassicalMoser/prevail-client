import type {
  CommandCard,
  Restrictions,
  RoundEffect,
  UnitStats,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';

// TODO(composition): the starting version, the costs, limit, stats and `-1`
// below are restated numbers. `-1` is `NO_INSPIRATION_RANGE`, which the rules
// package exports; the rest (cost 7 and 11, limit 4, the stat line) I could not
// trace to a rule or a rules constant. What would settle it: name each as a
// rules value, or say here that it is the author's starting point only.
const INITIAL_VERSION = '0.0.1';

/**
 * Map an artwork field to UnitType.imageUrl.
 * A blank input means no artwork. The published schema uses null for that,
 * and it rejects undefined, so the domain null is produced here and nowhere else.
 */
// Called by `defaultUnitCardDraft` and the unit identity section's artwork field.
function unitArtworkUrlFromInput(raw: string): string | null {
  // Stray spaces are not part of an address.
  const trimmed = raw.trim();
  if (trimmed === '') {
    // The author cleared the field, so the card has no artwork.
    // oxlint-disable-next-line unicorn/no-null -- UnitType.imageUrl is string | null
    return null;
  }

  // The caller gets the address the author typed.
  return trimmed;
}

// A restriction that restricts nothing: no filter and no inspiration range
// (§4.2.7: a range printed as — means no restriction). A new object each call,
// so two parts of a draft never share one. Used by the defaults below.
const emptyRestrictions = (): Restrictions => ({
  restrictionType: 'none',
  inspirationRangeRestriction: -1,
});

// A round effect with no restriction and no modifiers yet, for a card that
// has not chosen one. A new object each call.
const emptyRoundEffect = (): RoundEffect => ({
  restrictions: emptyRestrictions(),
  modifiers: [],
});

/** Default command card body for authoring the first version of an empty card. */
// Called by `useCommandCardEditor` as the card an author starts from. The
// draft is not valid yet (the schema wants a name and at least one modifier);
// the editor says so until the author fills them in.
const defaultCommandCardDraft = (id: string): CommandCard => ({
  id,
  version: INITIAL_VERSION,
  name: '',
  initiative: 1,
  modifiers: [],
  command: {
    size: 'units',
    type: 'movement',
    number: 1,
    restrictions: emptyRestrictions(),
    modifiers: [],
  },
  roundEffect: emptyRoundEffect(),
  unitSupport: { supportType: 'generic', count: 1 },
  cost: 7,
});

// The stat line a new unit card starts with: a middling unit the author tunes.
const defaultUnitStats: UnitStats = {
  attack: 3,
  range: 0,
  speed: 2,
  flexibility: 2,
  retreat: 3,
  reverse: 4,
  rout: 5,
};

/** Default unit card body for authoring the first version of an empty card. */
// Called by `useUnitCardEditor` as the card an author starts from. Not valid
// until it has a name.
const defaultUnitCardDraft = (id: string): UnitType => ({
  id,
  version: INITIAL_VERSION,
  name: '',
  imageUrl: unitArtworkUrlFromInput(''),
  traits: [],
  stats: defaultUnitStats,
  cost: 11,
  limit: 4,
  morale: 0,
});

export {
  unitArtworkUrlFromInput,
  defaultCommandCardDraft,
  defaultUnitCardDraft,
};
