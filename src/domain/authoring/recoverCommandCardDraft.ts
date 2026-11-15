import {
  commandCardSchema,
  commandSchema,
  roundEffectSchema,
  statModifierSchema,
  traits,
  unitSupportSchema,
} from '@classicalmoser/prevail-rules/domain';
import type {
  CommandCard,
  Restrictions,
  StatModifier,
  Trait,
} from '@classicalmoser/prevail-rules/domain';
import { defaultCommandCardDraft } from './cardDraftDefaults';
import { draftValidationMessages } from './draftValidationMessages';

/**
 * A stored command card opened for authoring.
 * `messages` are schema problems still in the draft.
 * `notices` explain fields the current schema cannot keep.
 */
// Written by `recoverCommandCardDraft`; read by the command card query, which
// hands `card` to the editor and lists `messages` and `notices` beside it.
interface RecoveredCommandCardDraft {
  /** The card to edit: the stored one, or a repaired shell of it. */
  card: CommandCard;
  /** What the current schema still refuses in `card`; empty when it is valid. */
  messages: readonly string[];
  /** What the recovery changed on purpose, such as dropped unit-type ids. */
  notices: readonly string[];
}

// TODO(composition): written twice; see `recoverUnitCardDraft`.
// Narrows stored JSON, which has no type, to something its fields can be read from.
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// TODO(composition): `recoverUnitCardDraft` asks the same question with
// `traitSchema.safeParse`. Compared: both answer yes or no and neither throws;
// this narrows a string to `Trait` by walking the rules' `traits` list. One
// would do for both.
function isTrait(value: string): value is Trait {
  // A trait a legacy card named must still be a trait the rules know (§3).
  for (const trait of traits) {
    if (trait === value) {
      return true;
    }
  }

  // Not a trait the current rules have, so it is not kept.
  return false;
}

// A stored list of ids or trait names, with anything else dropped, so a legacy
// card's hand-edited or damaged list does not stop it from opening.
function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const entries = value.filter(
    (entry): entry is string => typeof entry === 'string',
  );

  // The caller gets only the entries that are text.
  return entries;
}

// TODO(composition): the `-1` is `NO_INSPIRATION_RANGE`, which prevail-rules
// exports; see `restrictionsWithInspirationRange`.
function inspirationRange(value: unknown): number {
  // A stored number is the card's reach (§4.2.7) and is kept.
  if (typeof value === 'number') {
    return value;
  }

  // A missing reach means the card had no cap, as an unset field does.
  return -1;
}

/**
 * Legacy restrictions stored traits and unit types on one object.
 * The current schema allows only one of those filters.
 * Traits win when both lists are present. The dropped ids are reported separately.
 */
function legacyRestrictions(value: Record<string, unknown>): {
  restrictions: Restrictions;
  droppedUnitTypeIds: readonly string[];
} {
  // The reach is kept whichever filter survives.
  const range = inspirationRange(value.inspirationRangeRestriction);
  const listedTraits = stringList(value.traitRestrictions);
  const traitRestrictions = listedTraits.filter((entry) => isTrait(entry));
  const unitRestrictions = stringList(value.unitRestrictions);

  // A card that listed both is told apart from one that listed one: traits
  // win and the unit-type ids go back to the caller, who reports them.
  if (traitRestrictions.length > 0 && unitRestrictions.length > 0) {
    const restrictions: Restrictions = {
      restrictionType: 'trait',
      inspirationRangeRestriction: range,
      traitRestrictions,
    };

    // The caller gets the trait filter and the ids it had to drop.
    return { restrictions, droppedUnitTypeIds: unitRestrictions };
  }

  // Traits alone: kept, nothing dropped.
  if (traitRestrictions.length > 0) {
    const restrictions: Restrictions = {
      restrictionType: 'trait',
      inspirationRangeRestriction: range,
      traitRestrictions,
    };

    // The caller gets the trait filter; nothing was lost.
    return { restrictions, droppedUnitTypeIds: [] };
  }

  // Unit types alone: kept, nothing dropped.
  if (unitRestrictions.length > 0) {
    const restrictions: Restrictions = {
      restrictionType: 'unitType',
      inspirationRangeRestriction: range,
      unitRestrictions,
    };

    // The caller gets the unit-type filter; nothing was lost.
    return { restrictions, droppedUnitTypeIds: [] };
  }

  // Neither list: the card restricted nothing but its reach.
  const restrictions: Restrictions = {
    restrictionType: 'none',
    inspirationRangeRestriction: range,
  };

  // The caller gets an unfiltered restriction; nothing was lost.
  return { restrictions, droppedUnitTypeIds: [] };
}

// TODO(composition): the test for "already a current restriction" is written
// here and again in `mixedFilterNotice`; the two must agree or a notice is
// shown for a card that was not changed. A named `isCurrentRestriction`
// would settle it.
function normalizeRestrictions(value: unknown): unknown {
  // Not an object: left for the schema to refuse.
  if (!isRecord(value)) {
    return value;
  }

  // A restriction already in the current form is kept as stored.
  if (
    value.restrictionType === 'none' ||
    value.restrictionType === 'trait' ||
    value.restrictionType === 'unitType'
  ) {
    return value;
  }

  // Otherwise it is the legacy form, which is rewritten to one filter.
  const legacy = legacyRestrictions(value);

  // The caller gets a restriction the current schema can parse.
  return legacy.restrictions;
}

// Keeps a command's current fields, with its restrictions rewritten if legacy.
function knownCommand(value: unknown): unknown {
  if (!isRecord(value)) {
    return value;
  }
  const command = {
    size: value.size,
    type: value.type,
    number: value.number,
    restrictions: normalizeRestrictions(value.restrictions),
    modifiers: value.modifiers,
  };

  // The caller gets the command as the current schema reads it.
  return command;
}

// Keeps a round effect's current fields, with its restrictions rewritten if legacy.
function knownRoundEffect(value: unknown): unknown {
  if (!isRecord(value)) {
    return value;
  }
  const roundEffect = {
    restrictions: normalizeRestrictions(value.restrictions),
    modifiers: value.modifiers,
  };

  // The caller gets the round effect as the current schema reads it.
  return roundEffect;
}

/** Known card fields only, so a strict schema can ignore retired keys. */
function knownCommandCard(stored: unknown): unknown {
  if (!isRecord(stored)) {
    return stored;
  }
  const card = {
    id: stored.id,
    version: stored.version,
    name: stored.name,
    initiative: stored.initiative,
    modifiers: stored.modifiers,
    command: knownCommand(stored.command),
    roundEffect: knownRoundEffect(stored.roundEffect),
    unitSupport: stored.unitSupport,
    cost: stored.cost,
  };

  // The caller gets the card with only its current fields.
  return card;
}

// The notice for one part ("Command" or "Round effect") that a legacy card
// gave both trait and unit-type filters, naming the unit types left out so the
// author can add them back by hand. `undefined` when nothing was dropped.
function mixedFilterNotice(
  label: string,
  restrictions: unknown,
): string | undefined {
  // Nothing to say about a part that is not an object.
  if (!isRecord(restrictions)) {
    return undefined;
  }

  // A restriction already in the current form lost nothing.
  if (
    restrictions.restrictionType === 'none' ||
    restrictions.restrictionType === 'trait' ||
    restrictions.restrictionType === 'unitType'
  ) {
    return undefined;
  }

  // A legacy restriction that kept everything needs no notice.
  const legacy = legacyRestrictions(restrictions);
  if (legacy.droppedUnitTypeIds.length === 0) {
    return undefined;
  }

  // The author is told which ids were left out, because a card cannot require
  // both traits and unit types.
  const ids = legacy.droppedUnitTypeIds.join(', ');
  const notice = `${label} unit type restrictions were not copied because a card cannot require both traits and unit types: ${ids}`;

  // The caller gets one sentence for the editor's notice list.
  return notice;
}

// Both parts of a stored card, checked for a dropped filter. Caller:
// `recoverCommandCardDraft`, which hands the sentences to the editor.
function mixedFilterNotices(stored: unknown): string[] {
  if (!isRecord(stored)) {
    return [];
  }
  const notices: string[] = [];
  const command = isRecord(stored.command) ? stored.command : undefined;
  const commandNotice = mixedFilterNotice('Command', command?.restrictions);
  if (commandNotice !== undefined) {
    notices.push(commandNotice);
  }
  const roundEffect = isRecord(stored.roundEffect)
    ? stored.roundEffect
    : undefined;
  const roundNotice = mixedFilterNotice(
    'Round effect',
    roundEffect?.restrictions,
  );
  if (roundNotice !== undefined) {
    notices.push(roundNotice);
  }

  // The caller gets a notice for each part that lost something.
  return notices;
}

// The discard modifiers of a stored card, all or nothing, as `traitList` does
// for a unit's traits: one unreadable entry sends the list back to the default.
function statModifierList(
  value: unknown,
  fallback: StatModifier[],
): StatModifier[] {
  if (!Array.isArray(value)) {
    return fallback;
  }
  const modifiers: StatModifier[] = [];
  for (const entry of value) {
    const parsed = statModifierSchema.safeParse(entry);
    if (!parsed.success) {
      return fallback;
    }
    modifiers.push(parsed.data);
  }

  // The caller gets the modifiers as stored, every one of them valid.
  return modifiers;
}

// TODO(wrong): as in `unitCardShell`, a field the stored card gets wrong is
// replaced by the default without a word, and `recoverCommandCardDraft` then
// validates this repaired shell, so the author may see no message for a field
// that was swapped. What would settle it: a message per replaced field, or
// messages from the stored body and the shell only as the thing to edit.
function commandCardShell(stored: unknown, id: string): CommandCard {
  // An unreadable body opens as a new card, so the editor still opens.
  const fallback = defaultCommandCardDraft(id);
  if (!isRecord(stored)) {
    return fallback;
  }
  const command = commandSchema.safeParse(stored.command);
  const roundEffect = roundEffectSchema.safeParse(stored.roundEffect);
  const unitSupport = unitSupportSchema.safeParse(stored.unitSupport);
  const card: CommandCard = {
    id: typeof stored.id === 'string' ? stored.id : fallback.id,
    version:
      typeof stored.version === 'string' ? stored.version : fallback.version,
    name: typeof stored.name === 'string' ? stored.name : fallback.name,
    initiative:
      typeof stored.initiative === 'number'
        ? stored.initiative
        : fallback.initiative,
    cost: typeof stored.cost === 'number' ? stored.cost : fallback.cost,
    modifiers: statModifierList(stored.modifiers, fallback.modifiers),
    command: command.success ? command.data : fallback.command,
    roundEffect: roundEffect.success ? roundEffect.data : fallback.roundEffect,
    unitSupport: unitSupport.success ? unitSupport.data : fallback.unitSupport,
  };

  // The caller gets a card made of what was readable and defaults for the rest.
  return card;
}

/**
 * Open a stored command card in the editor.
 * A body the current schema rejects still becomes a draft, so the author can
 * preview the published art and publish a new version.
 *
 * Does not throw: a stored card the schema rejects is an ordinary input.
 * Caller: the command card query, once per stored card it opens.
 */
function recoverCommandCardDraft(
  stored: unknown,
  id: string,
): RecoveredCommandCardDraft {
  // Retired keys are dropped and legacy restrictions rewritten first, so only
  // a real fault in a current field stops a card from opening as stored.
  const projected = knownCommandCard(stored);
  const parsed = commandCardSchema.safeParse(projected);

  // Notices come from the stored body, so they name what the rewrite dropped.
  const notices = mixedFilterNotices(stored);
  if (parsed.success) {
    const recovered: RecoveredCommandCardDraft = {
      card: parsed.data,
      messages: [],
      notices,
    };

    // The author edits the card as stored (legacy filters rewritten), with
    // notices for anything the rewrite dropped.
    return recovered;
  }

  // The schema refuses the stored body, so the author is given a repaired
  // card to fix and publish as a new version.
  const card = commandCardShell(isRecord(projected) ? projected : stored, id);
  const shellParsed = commandCardSchema.safeParse(card);
  const messages = shellParsed.success
    ? []
    : draftValidationMessages(shellParsed.error.issues);
  const recovered: RecoveredCommandCardDraft = {
    card,
    messages,
    notices,
  };

  // The author gets the repaired card, what is still wrong, and what changed.
  return recovered;
}

export { type RecoveredCommandCardDraft, recoverCommandCardDraft };
