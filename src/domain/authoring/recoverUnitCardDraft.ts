import {
  traitSchema,
  unitStatsSchema,
  unitTypeSchema,
} from '@classicalmoser/prevail-rules/domain';
import type { Trait, UnitType } from '@classicalmoser/prevail-rules/domain';
import { defaultUnitCardDraft } from './cardDraftDefaults';
import { draftValidationMessages } from './draftValidationMessages';

/** A stored unit card opened for authoring, even when it fails the current schema. */
interface RecoveredUnitCardDraft {
  card: UnitType;
  messages: readonly string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function knownUnitCard(stored: unknown): unknown {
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
  return card;
}

function traitList(value: unknown, fallback: Trait[]): Trait[] {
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
  return traits;
}

function unitCardShell(stored: unknown, id: string): UnitType {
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
  return card;
}

/**
 * Open a stored unit card in the editor.
 * A body the current schema rejects still becomes a draft the author can fix
 * and publish as a new version.
 */
function recoverUnitCardDraft(
  stored: unknown,
  id: string,
): RecoveredUnitCardDraft {
  const projected = knownUnitCard(stored);
  const parsed = unitTypeSchema.safeParse(projected);
  if (parsed.success) {
    const recovered: RecoveredUnitCardDraft = {
      card: parsed.data,
      messages: [],
    };
    return recovered;
  }

  const card = unitCardShell(isRecord(projected) ? projected : stored, id);
  const shellParsed = unitTypeSchema.safeParse(card);
  const messages = shellParsed.success
    ? []
    : draftValidationMessages(shellParsed.error.issues);
  const recovered: RecoveredUnitCardDraft = { card, messages };
  return recovered;
}

export { type RecoveredUnitCardDraft, recoverUnitCardDraft };
