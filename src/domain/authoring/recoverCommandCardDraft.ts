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
interface RecoveredCommandCardDraft {
  card: CommandCard;
  messages: readonly string[];
  notices: readonly string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isTrait(value: string): value is Trait {
  for (const trait of traits) {
    if (trait === value) {
      return true;
    }
  }
  return false;
}

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const entries = value.filter(
    (entry): entry is string => typeof entry === 'string',
  );
  return entries;
}

function inspirationRange(value: unknown): number {
  if (typeof value === 'number') {
    return value;
  }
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
  const range = inspirationRange(value.inspirationRangeRestriction);
  const listedTraits = stringList(value.traitRestrictions);
  const traitRestrictions = listedTraits.filter((entry) => isTrait(entry));
  const unitRestrictions = stringList(value.unitRestrictions);

  if (traitRestrictions.length > 0 && unitRestrictions.length > 0) {
    const restrictions: Restrictions = {
      restrictionType: 'trait',
      inspirationRangeRestriction: range,
      traitRestrictions,
    };
    return { restrictions, droppedUnitTypeIds: unitRestrictions };
  }

  if (traitRestrictions.length > 0) {
    const restrictions: Restrictions = {
      restrictionType: 'trait',
      inspirationRangeRestriction: range,
      traitRestrictions,
    };
    return { restrictions, droppedUnitTypeIds: [] };
  }

  if (unitRestrictions.length > 0) {
    const restrictions: Restrictions = {
      restrictionType: 'unitType',
      inspirationRangeRestriction: range,
      unitRestrictions,
    };
    return { restrictions, droppedUnitTypeIds: [] };
  }

  const restrictions: Restrictions = {
    restrictionType: 'none',
    inspirationRangeRestriction: range,
  };
  return { restrictions, droppedUnitTypeIds: [] };
}

function normalizeRestrictions(value: unknown): unknown {
  if (!isRecord(value)) {
    return value;
  }
  if (
    value.restrictionType === 'none' ||
    value.restrictionType === 'trait' ||
    value.restrictionType === 'unitType'
  ) {
    return value;
  }
  const legacy = legacyRestrictions(value);
  return legacy.restrictions;
}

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
  return command;
}

function knownRoundEffect(value: unknown): unknown {
  if (!isRecord(value)) {
    return value;
  }
  const roundEffect = {
    restrictions: normalizeRestrictions(value.restrictions),
    modifiers: value.modifiers,
  };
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
  return card;
}

function mixedFilterNotice(
  label: string,
  restrictions: unknown,
): string | undefined {
  if (!isRecord(restrictions)) {
    return undefined;
  }
  if (
    restrictions.restrictionType === 'none' ||
    restrictions.restrictionType === 'trait' ||
    restrictions.restrictionType === 'unitType'
  ) {
    return undefined;
  }
  const legacy = legacyRestrictions(restrictions);
  if (legacy.droppedUnitTypeIds.length === 0) {
    return undefined;
  }
  const ids = legacy.droppedUnitTypeIds.join(', ');
  const notice = `${label} unit type restrictions were not copied because a card cannot require both traits and unit types: ${ids}`;
  return notice;
}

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
  return notices;
}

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
  return modifiers;
}

function commandCardShell(stored: unknown, id: string): CommandCard {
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
  return card;
}

/**
 * Open a stored command card in the editor.
 * A body the current schema rejects still becomes a draft, so the author can
 * preview the published art and publish a new version.
 */
function recoverCommandCardDraft(
  stored: unknown,
  id: string,
): RecoveredCommandCardDraft {
  const projected = knownCommandCard(stored);
  const parsed = commandCardSchema.safeParse(projected);
  const notices = mixedFilterNotices(stored);
  if (parsed.success) {
    const recovered: RecoveredCommandCardDraft = {
      card: parsed.data,
      messages: [],
      notices,
    };
    return recovered;
  }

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
  return recovered;
}

export { type RecoveredCommandCardDraft, recoverCommandCardDraft };
