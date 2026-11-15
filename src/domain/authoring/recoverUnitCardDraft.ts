import {
  traitSchema,
  unitStatsSchema,
  unitTypeSchema,
} from '@classicalmoser/prevail-rules/domain';
import type { Trait, UnitType } from '@classicalmoser/prevail-rules/domain';
import { defaultUnitCardDraft } from './cardDraftDefaults';
import { draftValidationMessages } from './draftValidationMessages';

/** A stored unit card opened for authoring, even when it fails the current schema. */
// Written by `recoverUnitCardDraft`; read by the unit card query, which hands
// `card` to the editor and `messages` to its error list.
interface RecoveredUnitCardDraft {
  /** The card to edit: the stored one, or a repaired shell of it. */
  card: UnitType;
  /** What the current schema still refuses in `card`; empty when it is valid. */
  messages: readonly string[];
}

// TODO(composition): `isRecord` is written twice, here and in
// `recoverCommandCardDraft`. Compared: identical. Searched prevail-rules and
// the rest of src for another; none. One shared guard would settle it.
// Narrows stored JSON, which has no type, to something its fields can be read from.
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Keeps only the fields the current unit card has, so a key a retired version
// stored does not make a strict schema refuse a card that is otherwise fine.
function knownUnitCard(stored: unknown): unknown {
  // Not an object: nothing to project, so the schema's refusal reaches the author.
  if (!isRecord(stored)) {
    return stored;
  }
  const card = {
    id: stored.id,
    name: stored.name,
    imageUrl: stored.imageUrl,
    version: stored.version,
    traits: stored.traits,
    stats: stored.stats,
    morale: stored.morale,
    cost: stored.cost,
    limit: stored.limit,
  };

  // The caller gets the card's current fields and nothing else.
  return card;
}

// The traits of a stored card, all or nothing: one unreadable entry sends the
// whole list back to the default, so a half-parsed list is never shown as
// authored.
function traitList(value: unknown, fallback: Trait[]): Trait[] {
  // A stored list is expected; anything else is replaced.
  if (!Array.isArray(value)) {
    return fallback;
  }
  const traits: Trait[] = [];
  for (const entry of value) {
    const parsed = traitSchema.safeParse(entry);
    if (!parsed.success) {
      return fallback;
    }
    traits.push(parsed.data);
  }

  // The caller gets the traits as stored, every one of them valid.
  return traits;
}

// TODO(wrong): each field a stored card gets wrong is replaced by the default
// quietly. `recoverUnitCardDraft` then validates this repaired shell, so the
// author sees no message for a field that was swapped (stored cost `"x"`
// becomes 11 and the shell parses). The messages describe the shell, not the
// stored card. What would settle it: collect a message for each replaced
// field, or validate the stored body for the messages and use the shell only
// as the thing to edit.
function unitCardShell(stored: unknown, id: string): UnitType {
  // An unreadable body opens as a new card, so the editor still opens.
  const fallback = defaultUnitCardDraft(id);
  if (!isRecord(stored)) {
    return fallback;
  }
  const stats = unitStatsSchema.safeParse(stored.stats);
  const imageUrl =
    typeof stored.imageUrl === 'string' || stored.imageUrl === null
      ? stored.imageUrl
      : fallback.imageUrl;
  const card: UnitType = {
    id: typeof stored.id === 'string' ? stored.id : fallback.id,
    name: typeof stored.name === 'string' ? stored.name : fallback.name,
    imageUrl,
    version:
      typeof stored.version === 'string' ? stored.version : fallback.version,
    traits: traitList(stored.traits, fallback.traits),
    stats: stats.success ? stats.data : fallback.stats,
    morale: typeof stored.morale === 'number' ? stored.morale : fallback.morale,
    cost: typeof stored.cost === 'number' ? stored.cost : fallback.cost,
    limit: typeof stored.limit === 'number' ? stored.limit : fallback.limit,
  };

  // The caller gets a card made of what was readable and defaults for the rest.
  return card;
}

/**
 * Open a stored unit card in the editor.
 * A body the current schema rejects still becomes a draft the author can fix
 * and publish as a new version.
 *
 * Does not throw: a stored card the schema rejects is an ordinary input.
 * Caller: the unit card query, once per stored card it opens.
 */
function recoverUnitCardDraft(
  stored: unknown,
  id: string,
): RecoveredUnitCardDraft {
  // Retired keys are dropped first, so only a real fault in a current field
  // stops a card from opening as it was stored.
  const projected = knownUnitCard(stored);
  const parsed = unitTypeSchema.safeParse(projected);
  if (parsed.success) {
    const recovered: RecoveredUnitCardDraft = {
      card: parsed.data,
      messages: [],
    };

    // The author edits the card exactly as it was stored, with nothing flagged.
    return recovered;
  }

  // The schema refuses the stored body, so the author is given a repaired
  // card to fix and publish as a new version.
  const card = unitCardShell(isRecord(projected) ? projected : stored, id);
  const shellParsed = unitTypeSchema.safeParse(card);
  const messages = shellParsed.success
    ? []
    : draftValidationMessages(shellParsed.error.issues);
  const recovered: RecoveredUnitCardDraft = { card, messages };

  // The author gets the repaired card and what is still wrong with it.
  return recovered;
}

export { type RecoveredUnitCardDraft, recoverUnitCardDraft };
