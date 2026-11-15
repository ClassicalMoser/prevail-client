import {
  commandSizes,
  commandTypes,
  statModifiers,
  traits,
  unitStatNames,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Command,
  Restrictions,
  StatModifier,
  Trait,
  UnitStatName,
  UnitSupport,
} from '@classicalmoser/prevail-rules/domain';

/** One option an authoring control offers: the rules value, and what the author reads. */
// Written by `choicesFor` and the hand-written lists below; read by the card
// editors' select and toggle controls, which yield `value` and show `label`.
interface AuthoringChoice<TValue extends string> {
  /** The rules value the control yields, so nothing parses a string. */
  value: TValue;
  /** The words the author reads for that value. */
  label: string;
}

/**
 * A rules key as words: `rangedAttack` reads "Ranged attack". The rules name
 * these values in camelCase, and an author should not have to read a key.
 */
// TODO(composition): a fourth camelCase-to-words helper (see
// `gameState/phaseSummary`, `labels/playerChoiceTitle`,
// `authoring/gameModeLabel`). Compared: this one splits lower-to-upper and
// lowercases the rest ("Ranged attack"); the others split before every
// capital and keep case ("Ranged Attack"). Unlike them it only ever sees
// rules list values, so it is not a fallback for an unknown key; the
// difference in case is the thing to settle.
function keyWords(key: string): string {
  // Words come apart where a lowercase letter meets a capital.
  const spaced = key.replaceAll(
    /(?<lower>[a-z])(?<upper>[A-Z])/gu,
    '$<lower> $<upper>',
  );

  // Sentence case, so a list of options reads as a list of phrases.
  const words = spaced.charAt(0).toUpperCase() + spaced.slice(1).toLowerCase();

  // The caller gets the key as an author reads it.
  return words;
}

/** Offer every value of a rules list, in the rules' order, each labelled in words. */
function choicesFor<TValue extends string>(
  values: readonly TValue[],
): readonly AuthoringChoice<TValue>[] {
  // The rules package owns the list, so a value it adds appears in the editor
  // without a client change.
  const choices = values.map((value) => {
    const choice: AuthoringChoice<TValue> = { value, label: keyWords(value) };
    return choice;
  });

  // The caller gets one option per rules value, in the rules' order.
  return choices;
}

/** The sizes a card's command can name (units or lines). */
const commandSizeChoices: readonly AuthoringChoice<Command['size']>[] =
  choicesFor(commandSizes);

/** The kinds of order a card's command can give. */
const commandTypeChoices: readonly AuthoringChoice<Command['type']>[] =
  choicesFor(commandTypes);

/** The traits a unit can carry, and a restriction or support can name. */
const traitChoices: readonly AuthoringChoice<Trait>[] = choicesFor(traits);

/** The stats a card's modifier can change. */
const statModifierChoices: readonly AuthoringChoice<StatModifier>[] =
  choicesFor(statModifiers);

/** The stats a unit card sets. */
const unitStatChoices: readonly AuthoringChoice<UnitStatName>[] =
  choicesFor(unitStatNames);

// The labels here are written by hand, not spaced from the key, because the
// plural ("Traits") says what the filter holds.
/** What a card's restriction filters on. A card uses one or neither. */
const restrictionFilterChoices: readonly AuthoringChoice<
  Restrictions['restrictionType']
>[] = [
  { value: 'none', label: 'None' },
  { value: 'trait', label: 'Traits' },
  { value: 'unitType', label: 'Unit types' },
];

/** What a card's unit support counts: any unit, a trait, or one unit type. */
const supportTypeChoices: readonly AuthoringChoice<
  UnitSupport['supportType']
>[] = [
  { value: 'generic', label: 'Generic' },
  { value: 'trait', label: 'Trait' },
  { value: 'unitType', label: 'Unit type' },
];

export {
  commandSizeChoices,
  commandTypeChoices,
  restrictionFilterChoices,
  statModifierChoices,
  supportTypeChoices,
  traitChoices,
  unitStatChoices,
  type AuthoringChoice,
};
