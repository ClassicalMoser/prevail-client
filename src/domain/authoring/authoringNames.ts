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
/** A modifier's change, signed: "+1", "0", "−2", with a true minus, not a hyphen. */
function signedModifierValue(value: number): string {
  if (value < 0) {
    return `\u2212${Math.abs(value)}`;
  }
  return value > 0 ? `+${value}` : String(value);
}

function modifierName(modifier: Modifier): string {
  const stat =
    statModifierChoices.find((choice) => choice.value === modifier.type)
      ?.label ?? modifier.type;
  return `${stat} ${signedModifierValue(modifier.value)}`;
}

export { modifierName, removeChoiceName, signedModifierValue, unitTypeChoices };
