import type { UnitType } from '@classicalmoser/prevail-rules/domain';

/** How the unit browser orders units. Read by `compareArmyUnits`; chosen at the bar. */
type ArmyUnitSort = 'name' | 'cost-desc' | 'cost-asc';

/** Which units the browser lists: all, those in the army, or those not. */
type ArmyUnitRoster = 'any' | 'in-army' | 'available';

/**
 * What the author has asked the unit browser to show. Held by the card browser
 * component as its own view state and replaced, never changed.
 */
interface ArmyUnitBrowseQuery {
  /** The order of the list. */
  sort: ArmyUnitSort;
  /** The narrowing by membership in the army. */
  roster: ArmyUnitRoster;
}

// TODO(composition): the same shape as `AuthoringChoice` in
// `authoringChoices` ({ value, label }). Compared: identical but for the name.
// One type would settle it.
interface ArmyUnitBrowseChoice<TValue extends string> {
  /** The value the control yields. */
  value: TValue;
  /** The words the author reads. */
  label: string;
}

/** The browser as it first opens: every unit, by name. */
const openArmyUnitBrowse: ArmyUnitBrowseQuery = {
  sort: 'name',
  roster: 'any',
};

/** The sort control's options. The card browser's bar reads them. */
const armyUnitSortChoices: readonly ArmyUnitBrowseChoice<ArmyUnitSort>[] = [
  { value: 'name', label: 'Name' },
  { value: 'cost-desc', label: 'Cost, high to low' },
  { value: 'cost-asc', label: 'Cost, low to high' },
];

/** The roster filter's options. The card browser's bar reads them. */
const armyUnitRosterChoices: readonly ArmyUnitBrowseChoice<ArmyUnitRoster>[] = [
  { value: 'any', label: 'All units' },
  { value: 'in-army', label: 'In this army' },
  { value: 'available', label: 'Not in this army' },
];

// Narrows a select's string to one of the choices' values without a cast.
// Find, not get: `undefined` when the string is not an option.
const choiceValue = <TValue extends string>(
  choices: readonly ArmyUnitBrowseChoice<TValue>[],
  value: string,
): TValue | undefined => {
  const match = choices.find((choice) => choice.value === value);
  if (match === undefined) {
    // The select yielded something that is not an option; the caller ignores it.
    return undefined;
  }

  // The caller gets the value, typed as the choices' own.
  return match.value;
};

// Called by the card browser when the sort select changes. Find, not get:
// `undefined` leaves the query as it was.
const armyUnitSortFromInput = (value: string): ArmyUnitSort | undefined => {
  const sort = choiceValue(armyUnitSortChoices, value);

  // The caller gets a sort, or nothing for a value the bar does not offer.
  return sort;
};

// Called by the card browser when the roster select changes. Find, not get.
const armyUnitRosterFromInput = (value: string): ArmyUnitRoster | undefined => {
  const roster = choiceValue(armyUnitRosterChoices, value);

  // The caller gets a roster, or nothing for a value the bar does not offer.
  return roster;
};

// The words for a chosen value, for the closed bar's summary.
const armyUnitChoiceLabel = <TValue extends string>(
  choices: readonly ArmyUnitBrowseChoice<TValue>[],
  value: TValue,
): string => {
  const match = choices.find((choice) => choice.value === value);
  if (match === undefined) {
    // TODO(wrong): `value` is typed as one of the choices' values, so this
    // is unreachable unless a choice list lacks one; a raw key would be shown.
    // It should throw, not paint the key (DESIGN: a question that should not
    // be asked).
    return value;
  }

  // The caller gets the words the select shows for that value.
  return match.label;
};

/**
 * What the closed filter bar shows.
 * Sort is always listed. The roster filter is listed only when it narrows the catalog.
 */
const armyUnitBrowseActiveLabels = (query: ArmyUnitBrowseQuery): string[] => {
  // The sort is not a filter; it has its own control on the bar.
  // Only a filter that narrows the catalog is worth showing when the bar is
  // closed, so the author sees why the list is short.
  const labels: string[] = [];
  if (query.roster !== 'any') {
    const roster = armyUnitChoiceLabel(armyUnitRosterChoices, query.roster);
    labels.push(roster);
  }

  // The caller gets the summary chips, empty when nothing is filtered.
  return labels;
};

/** The query with every filter open and its sort kept: what "Clear filters" leaves. */
const armyUnitBrowseFiltersCleared = (
  query: ArmyUnitBrowseQuery,
): ArmyUnitBrowseQuery => ({ ...openArmyUnitBrowse, sort: query.sort });

// Whether a unit passes the roster filter. Only `browseArmyUnits` calls it.
const matchesRoster = (
  unit: UnitType,
  armyUnitIds: ReadonlySet<string>,
  roster: ArmyUnitRoster,
): boolean => {
  // No filter: every unit is shown.
  if (roster === 'any') {
    return true;
  }
  const listed = armyUnitIds.has(unit.id);

  // "In this army" keeps the units the author has already taken.
  if (roster === 'in-army') {
    return listed;
  }

  // "Not in this army" keeps the units the author could still add.
  return !listed;
};

/**
 * Name order is the tie break so cost sorts stay stable.
 */
const compareArmyUnits = (
  sort: ArmyUnitSort,
  left: UnitType,
  right: UnitType,
): number => {
  const byName = left.name.localeCompare(right.name);
  if (sort === 'name') {
    return byName;
  }

  // Cost orders the list, since units cost points toward the army's ceiling
  // (§3.1.3); the direction is the author's choice.
  const direction = sort === 'cost-desc' ? -1 : 1;
  const byCost = (left.cost - right.cost) * direction;
  if (byCost !== 0) {
    return byCost;
  }

  // Equal cost falls back to name, so the list does not reshuffle.
  return byName;
};

/**
 * Units for the army card browser.
 * `armyUnitIds` is which catalog ids are already in the army.
 * The roster filter uses that set. Sort never changes the army.
 */
const browseArmyUnits = (
  units: readonly UnitType[],
  armyUnitIds: ReadonlySet<string>,
  query: ArmyUnitBrowseQuery,
): UnitType[] => {
  // The roster filter first, so the author sees only the units they asked for.
  const matched = units.filter((unit) => {
    const listed = matchesRoster(unit, armyUnitIds, query.roster);
    return listed;
  });

  // A copy is sorted, so the catalog from the query is never reordered.
  const sorted = matched.toSorted((left, right) => {
    const order = compareArmyUnits(query.sort, left, right);
    return order;
  });

  // The caller gets the units in the order the browser lists them.
  return sorted;
};

export {
  type ArmyUnitBrowseQuery,
  type ArmyUnitRoster,
  type ArmyUnitSort,
  armyUnitRosterChoices,
  armyUnitRosterFromInput,
  armyUnitSortChoices,
  armyUnitSortFromInput,
  armyUnitBrowseActiveLabels,
  browseArmyUnits,
  openArmyUnitBrowse,
  armyUnitBrowseFiltersCleared,
};
