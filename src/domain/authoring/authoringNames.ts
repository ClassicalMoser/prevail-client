import type { Modifier, UnitType } from '@classicalmoser/prevail-rules/domain';
import { statModifierChoices } from './authoringChoices';
import type { AuthoringChoice } from './authoringChoices';

/**
 * The unit cards an author can name, by name, in alphabetical order. The id
 * is the value, never shown.
 */
// Callers: the restrictions editor and the unit-support fields, to let an
// author name unit types a card restricts or supports.
function unitTypeChoices(
  units: readonly Pick<UnitType, 'id' | 'name'>[],
): AuthoringChoice<string>[] {
  // The author recognises a unit by its name, so the name is the label and
  // the id, which the card stores, never reaches the screen. Alphabetical,
  // so a long catalogue can be scanned.
  const choices = units
    .map((unit) => ({ value: unit.id, label: unit.name }))
    .toSorted((first, second) => first.label.localeCompare(second.label));

  // The caller gets the options for a unit-type picker.
  return choices;
}

/** The name of the button that takes one chosen item out of a list. */
// Called by the choice-list controls as `removeName`, so each remove button
// says which item it removes, not "Remove, Remove, Remove".
function removeChoiceName(label: string): string {
  // The caller gets the accessible name of one item's remove button.
  return `Remove ${label}`;
}

/** A modifier as an author reads it: the stat, then the signed change. */
/** A modifier's change, signed: "+1", "0", "−2", with a true minus, not a hyphen. */
// TODO(misleading): the two JSDoc lines above are one header and one that
// describes `modifierName` below; the first belongs to that function. Left in
// place; the author can move the first line.
function signedModifierValue(value: number): string {
  // A negative change is written with a true minus sign, which a screen reader
  // says as "minus" and a hyphen it may not.
  if (value < 0) {
    // The caller gets the signed, negative change.
    return `\u2212${Math.abs(value)}`;
  }

  // A gain carries a plus so the author sees the direction; zero has no sign.
  return value > 0 ? `+${value}` : String(value);
}

// Called by the modifier list editor as the legend of each modifier's fields.
function modifierName(modifier: Modifier): string {
  // The stat is named as the editor's own list names it, so the legend matches
  // the option the author picked.
  // TODO(composition): a modifier type the list lacks falls back to its raw
  // key, a quiet guess where DESIGN wants a fault. `Modifier['type']` and
  // `statModifiers` may be the same set, in which case the fallback is dead.
  const stat =
    statModifierChoices.find((choice) => choice.value === modifier.type)
      ?.label ?? modifier.type;

  // The caller gets the stat and its signed change, such as "Attack +1".
  return `${stat} ${signedModifierValue(modifier.value)}`;
}

export { modifierName, removeChoiceName, signedModifierValue, unitTypeChoices };
