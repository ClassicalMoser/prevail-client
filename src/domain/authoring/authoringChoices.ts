import {
  commandSizes,
  commandTypes,
  statModifiers,
  traits,
  unitStatNames,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Command,
  StatModifier,
  Trait,
  UnitStatName,
} from '@classicalmoser/prevail-rules/domain';

/** One option an authoring control offers: the rules value, and what the author reads. */
interface AuthoringChoice<TValue extends string> {
  value: TValue;
  label: string;
}

/**
 * A rules key as words: `rangedAttack` reads "Ranged attack". The rules name
 * these values in camelCase, and an author should not have to read a key.
 */
function keyWords(key: string): string {
  const spaced = key.replaceAll(
    /(?<lower>[a-z])(?<upper>[A-Z])/gu,
    '$<lower> $<upper>',
  );
  const words = spaced.charAt(0).toUpperCase() + spaced.slice(1).toLowerCase();
  return words;
}

/** Offer every value of a rules list, in the rules' order, each labelled in words. */
function choicesFor<TValue extends string>(
  values: readonly TValue[],
): readonly AuthoringChoice<TValue>[] {
  const choices = values.map((value) => {
    const choice: AuthoringChoice<TValue> = { value, label: keyWords(value) };
    return choice;
  });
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

export {
  commandSizeChoices,
  commandTypeChoices,
  statModifierChoices,
  traitChoices,
  unitStatChoices,
  type AuthoringChoice,
};
