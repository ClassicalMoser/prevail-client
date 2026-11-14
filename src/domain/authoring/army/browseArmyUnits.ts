import type { UnitType } from '@classicalmoser/prevail-rules/domain';

type ArmyUnitSort = 'name' | 'cost-desc' | 'cost-asc';

type ArmyUnitRoster = 'any' | 'in-army' | 'available';

interface ArmyUnitBrowseQuery {
  sort: ArmyUnitSort;
  roster: ArmyUnitRoster;
}

interface ArmyUnitBrowseChoice<TValue extends string> {
  value: TValue;
  label: string;
}

const openArmyUnitBrowse: ArmyUnitBrowseQuery = {
  sort: 'name',
  roster: 'any',
};

const armyUnitSortChoices: readonly ArmyUnitBrowseChoice<ArmyUnitSort>[] = [
  { value: 'name', label: 'Name' },
  { value: 'cost-desc', label: 'Cost, high to low' },
  { value: 'cost-asc', label: 'Cost, low to high' },
];

const armyUnitRosterChoices: readonly ArmyUnitBrowseChoice<ArmyUnitRoster>[] = [
  { value: 'any', label: 'All units' },
  { value: 'in-army', label: 'In this army' },
  { value: 'available', label: 'Not in this army' },
];

const choiceValue = <TValue extends string>(
  choices: readonly ArmyUnitBrowseChoice<TValue>[],
  value: string,
): TValue | undefined => {
  const match = choices.find((choice) => choice.value === value);
  if (match === undefined) {
    return undefined;
  }
  return match.value;
};

const armyUnitSortFromInput = (value: string): ArmyUnitSort | undefined => {
  const sort = choiceValue(armyUnitSortChoices, value);
  return sort;
};

const armyUnitRosterFromInput = (value: string): ArmyUnitRoster | undefined => {
  const roster = choiceValue(armyUnitRosterChoices, value);
  return roster;
};

const armyUnitChoiceLabel = <TValue extends string>(
  choices: readonly ArmyUnitBrowseChoice<TValue>[],
  value: TValue,
): string => {
  const match = choices.find((choice) => choice.value === value);
  if (match === undefined) {
    return value;
  }
  return match.label;
};

/**
 * What the closed filter bar shows.
 * Sort is always listed. The roster filter is listed only when it narrows the catalog.
 */
const armyUnitBrowseActiveLabels = (query: ArmyUnitBrowseQuery): string[] => {
  // The sort is not a filter; it has its own control on the bar.
  const labels: string[] = [];
  if (query.roster !== 'any') {
    const roster = armyUnitChoiceLabel(armyUnitRosterChoices, query.roster);
    labels.push(roster);
  }
  return labels;
};

/** The query with every filter open and its sort kept: what "Clear filters" leaves. */
const armyUnitBrowseFiltersCleared = (
  query: ArmyUnitBrowseQuery,
): ArmyUnitBrowseQuery => ({ ...openArmyUnitBrowse, sort: query.sort });

const matchesRoster = (
  unit: UnitType,
  armyUnitIds: ReadonlySet<string>,
  roster: ArmyUnitRoster,
): boolean => {
  if (roster === 'any') {
    return true;
  }
  const listed = armyUnitIds.has(unit.id);
  if (roster === 'in-army') {
    return listed;
  }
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
  const direction = sort === 'cost-desc' ? -1 : 1;
  const byCost = (left.cost - right.cost) * direction;
  if (byCost !== 0) {
    return byCost;
  }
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
  const matched = units.filter((unit) => {
    const listed = matchesRoster(unit, armyUnitIds, query.roster);
    return listed;
  });
  const sorted = matched.toSorted((left, right) => {
    const order = compareArmyUnits(query.sort, left, right);
    return order;
  });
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
