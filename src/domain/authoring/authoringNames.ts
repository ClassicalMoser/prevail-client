import type { Modifier, UnitType } from '@classicalmoser/prevail-rules/domain';
import { statModifierChoices } from './authoringChoices';
import type { AuthoringChoice } from './authoringChoices';

/**
 * The unit cards an author can name, by name, in alphabetical order. The id
 * is the value, never shown.
 */
function unitTypeChoices(
  units: readonly Pick<UnitType, 'id' | 'name'>[],
): AuthoringChoice<string>[] {
  const choices = units
    .map((unit) => ({ value: unit.id, label: unit.name }))
    .toSorted((first, second) => first.label.localeCompare(second.label));
  return choices;
}

/** The name of the button that takes one chosen item out of a list. */
function removeChoiceName(label: string): string {
  return `Remove ${label}`;
}

/** A modifier as an author reads it: the stat, then the signed change. */
function modifierName(modifier: Modifier): string {
  const stat =
    statModifierChoices.find((choice) => choice.value === modifier.type)
      ?.label ?? modifier.type;
  // A true minus, not a hyphen, so a negative change reads as one.
  const signed =
    modifier.value < 0
      ? `\u2212${Math.abs(modifier.value)}`
      : `${modifier.value > 0 ? '+' : ''}${modifier.value}`;
  return `${stat} ${signed}`;
}

export { modifierName, removeChoiceName, unitTypeChoices };
