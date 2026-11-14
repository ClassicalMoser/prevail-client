import type {
  CommandCard,
  CommandType,
  StatModifier,
  Trait,
} from '@classicalmoser/prevail-rules/domain';
import { traits } from '@classicalmoser/prevail-rules/domain';

type CommandCardSort =
  | 'initiative-desc'
  | 'initiative-asc'
  | 'cost-desc'
  | 'cost-asc'
  | 'name';

type CommandCardInitiativeFilter = 'any' | '1' | '2' | '3' | '4';

type CommandCardCommitFilter = 'any' | StatModifier;

type CommandCardSupportFilter = 'any' | 'generic' | 'trait' | 'unitType';

type CommandCardTraitFilter = 'any' | Trait;

type CommandCardCommandFilter = 'any' | CommandType;

interface CommandCardBrowseChoice<TValue extends string> {
  value: TValue;
  label: string;
}

interface CommandCardBrowseQuery {
  sort: CommandCardSort;
  initiative: CommandCardInitiativeFilter;
  commit: CommandCardCommitFilter;
  support: CommandCardSupportFilter;
  /** Used only while support is trait. Any other support ignores it. */
  trait: CommandCardTraitFilter;
  /** Used only while support is a specific unit. `'any'` is every unit-type card. */
  unitTypeId: string;
  command: CommandCardCommandFilter;
}

const openCommandCardBrowse: CommandCardBrowseQuery = {
  sort: 'initiative-desc',
  initiative: 'any',
  commit: 'any',
  support: 'any',
  trait: 'any',
  unitTypeId: 'any',
  command: 'any',
};

const commandCardSortChoices: readonly CommandCardBrowseChoice<CommandCardSort>[] =
  [
    { value: 'initiative-desc', label: 'Initiative, high to low' },
    { value: 'initiative-asc', label: 'Initiative, low to high' },
    { value: 'cost-desc', label: 'Cost, high to low' },
    { value: 'cost-asc', label: 'Cost, low to high' },
    { value: 'name', label: 'Name' },
  ];

const commandCardInitiativeChoices: readonly CommandCardBrowseChoice<CommandCardInitiativeFilter>[] =
  [
    { value: 'any', label: 'Any initiative' },
    { value: '1', label: '1' },
    { value: '2', label: '2' },
    { value: '3', label: '3' },
    { value: '4', label: '4' },
  ];

const commandCardCommitChoices: readonly CommandCardBrowseChoice<CommandCardCommitFilter>[] =
  [
    { value: 'any', label: 'Any commit' },
    { value: 'attack', label: 'Attack' },
    { value: 'range', label: 'Range' },
    { value: 'speed', label: 'Speed' },
    { value: 'flexibility', label: 'Flexibility' },
    { value: 'defense', label: 'Defense' },
  ];

const commandCardSupportChoices: readonly CommandCardBrowseChoice<CommandCardSupportFilter>[] =
  [
    { value: 'any', label: 'Any support' },
    { value: 'generic', label: 'Any unit' },
    { value: 'trait', label: 'Trait' },
    { value: 'unitType', label: 'Unit' },
  ];

const traitLabel = (trait: string): string => {
  const label = trait.charAt(0).toUpperCase() + trait.slice(1);
  return label;
};

const listedTraitChoices = traits.map((trait) => {
  const choice: CommandCardBrowseChoice<CommandCardTraitFilter> = {
    value: trait,
    label: traitLabel(trait),
  };
  return choice;
});

const anyTraitChoice: CommandCardBrowseChoice<CommandCardTraitFilter> = {
  value: 'any',
  label: 'Any trait',
};

const commandCardTraitChoices: readonly CommandCardBrowseChoice<CommandCardTraitFilter>[] =
  [anyTraitChoice, ...listedTraitChoices];

interface CommandCardBrowseUnit {
  id: string;
  name: string;
  traits: readonly Trait[];
}

/**
 * Trait options for an army.
 * Units already listed narrow the list to traits they wear.
 * An empty army keeps every trait, so command cards can be chosen first.
 * "Any trait" stays first. Listed traits stay in domain order.
 */
function commandCardTraitChoicesForUnits(
  units: readonly CommandCardBrowseUnit[],
): CommandCardBrowseChoice<CommandCardTraitFilter>[] {
  if (units.length === 0) {
    const open = [...commandCardTraitChoices];
    return open;
  }
  const present = new Set<Trait>();
  for (const unit of units) {
    for (const trait of unit.traits) {
      present.add(trait);
    }
  }
  const listed = listedTraitChoices.filter((choice) => {
    const value = choice.value;
    if (value === 'any') {
      return false;
    }
    return present.has(value);
  });
  const choices = [anyTraitChoice, ...listed];
  return choices;
}

/**
 * Unit options for an army.
 * Units already listed are the only choices.
 * An empty army uses the catalog, so command cards can be chosen first.
 * "Any unit" stays first and means every unit-type card.
 */
function commandCardUnitChoicesForUnits(
  units: readonly CommandCardBrowseUnit[],
  catalog: readonly CommandCardBrowseUnit[] = [],
): CommandCardBrowseChoice<string>[] {
  const source = units.length > 0 ? units : catalog;
  const anyUnit: CommandCardBrowseChoice<string> = {
    value: 'any',
    label: 'Any unit',
  };
  const sorted = [...source].toSorted((left, right) =>
    left.name.localeCompare(right.name),
  );
  const seen = new Set<string>();
  const listed: CommandCardBrowseChoice<string>[] = [];
  for (const unit of sorted) {
    if (seen.has(unit.id)) {
      continue;
    }
    seen.add(unit.id);
    const choice: CommandCardBrowseChoice<string> = {
      value: unit.id,
      label: unit.name,
    };
    listed.push(choice);
  }
  const choices = [anyUnit, ...listed];
  return choices;
}

function commandCardUnitTypeFromInput(
  value: string,
  units: readonly CommandCardBrowseUnit[],
): string | undefined {
  if (value === 'any') {
    return 'any';
  }
  const match = units.find((unit) => unit.id === value);
  if (match === undefined) {
    return undefined;
  }
  return match.id;
}

const commandCardCommandChoices: readonly CommandCardBrowseChoice<CommandCardCommandFilter>[] =
  [
    { value: 'any', label: 'Move or shoot' },
    { value: 'movement', label: 'Move' },
    { value: 'rangedAttack', label: 'Shoot' },
  ];

function choiceValue<TValue extends string>(
  choices: readonly CommandCardBrowseChoice<TValue>[],
  value: string,
): TValue | undefined {
  const match = choices.find((choice) => choice.value === value);
  if (match === undefined) {
    return undefined;
  }
  return match.value;
}

function commandCardSortFromInput(value: string): CommandCardSort | undefined {
  return choiceValue(commandCardSortChoices, value);
}

function commandCardInitiativeFromInput(
  value: string,
): CommandCardInitiativeFilter | undefined {
  return choiceValue(commandCardInitiativeChoices, value);
}

function commandCardCommitFromInput(
  value: string,
): CommandCardCommitFilter | undefined {
  return choiceValue(commandCardCommitChoices, value);
}

function commandCardSupportFromInput(
  value: string,
): CommandCardSupportFilter | undefined {
  return choiceValue(commandCardSupportChoices, value);
}

function commandCardTraitFromInput(
  value: string,
): CommandCardTraitFilter | undefined {
  const trait = choiceValue(commandCardTraitChoices, value);
  return trait;
}

function commandCardCommandFromInput(
  value: string,
): CommandCardCommandFilter | undefined {
  return choiceValue(commandCardCommandChoices, value);
}

function choiceLabel<TValue extends string>(
  choices: readonly CommandCardBrowseChoice<TValue>[],
  value: TValue,
): string {
  const match = choices.find((choice) => choice.value === value);
  if (match === undefined) {
    return value;
  }
  return match.label;
}

/**
 * What the closed filter bar shows.
 * Sort is always listed. A filter is listed only when it narrows the open catalog.
 * A chosen trait replaces the generic trait-support label.
 */
function commandCardBrowseActiveLabels(
  query: CommandCardBrowseQuery,
  unitChoices: readonly CommandCardBrowseChoice<string>[] = [],
): string[] {
  // The sort is not a filter; it has its own control on the bar.
  const labels: string[] = [];
  if (query.initiative !== 'any') {
    const initiative = choiceLabel(
      commandCardInitiativeChoices,
      query.initiative,
    );
    labels.push(`Initiative ${initiative}`);
  }
  if (query.commit !== 'any') {
    const commit = choiceLabel(commandCardCommitChoices, query.commit);
    labels.push(`Commit ${commit}`);
  }
  if (query.support === 'trait' && query.trait !== 'any') {
    const trait = choiceLabel(commandCardTraitChoices, query.trait);
    labels.push(trait);
  } else if (query.support === 'unitType' && query.unitTypeId !== 'any') {
    const unit = unitChoices.find(
      (choice) => choice.value === query.unitTypeId,
    );
    const name = unit === undefined ? 'Unit' : unit.label;
    labels.push(name);
  } else if (query.support !== 'any') {
    const support = choiceLabel(commandCardSupportChoices, query.support);
    labels.push(support);
  }
  if (query.command !== 'any') {
    const command = choiceLabel(commandCardCommandChoices, query.command);
    labels.push(command);
  }
  return labels;
}

function matchesInitiative(
  card: CommandCard,
  initiative: CommandCardInitiativeFilter,
): boolean {
  if (initiative === 'any') {
    return true;
  }
  return String(card.initiative) === initiative;
}

function matchesCommit(
  card: CommandCard,
  commit: CommandCardCommitFilter,
): boolean {
  if (commit === 'any') {
    return true;
  }
  const included = card.modifiers.includes(commit);
  return included;
}

function matchesSupport(
  card: CommandCard,
  support: CommandCardSupportFilter,
  trait: CommandCardTraitFilter,
  unitTypeId: string,
): boolean {
  if (support === 'any') {
    return true;
  }
  const unitSupport = card.unitSupport;
  if (unitSupport.supportType !== support) {
    return false;
  }
  if (support === 'trait' && trait !== 'any') {
    if (unitSupport.supportType !== 'trait') {
      return false;
    }
    return unitSupport.trait === trait;
  }
  if (support === 'unitType' && unitTypeId !== 'any') {
    if (unitSupport.supportType !== 'unitType') {
      return false;
    }
    return unitSupport.unitTypeId === unitTypeId;
  }
  return true;
}

function matchesCommand(
  card: CommandCard,
  command: CommandCardCommandFilter,
): boolean {
  if (command === 'any') {
    return true;
  }
  return card.command.type === command;
}

function compareCommandCards(
  sort: CommandCardSort,
  left: CommandCard,
  right: CommandCard,
): number {
  const byName = left.name.localeCompare(right.name);
  if (sort === 'name') {
    return byName;
  }
  const descending = sort === 'initiative-desc' || sort === 'cost-desc';
  const direction = descending ? -1 : 1;
  const byCost = sort === 'cost-desc' || sort === 'cost-asc';
  const difference = byCost
    ? left.cost - right.cost
    : left.initiative - right.initiative;
  const order = difference * direction;
  if (order !== 0) {
    return order;
  }
  return byName;
}

/**
 * Filter and sort the current command-card list for the browser.
 * Initiative and cost ties break by name so the order stays stable.
 */
function browseCommandCards(
  cards: readonly CommandCard[],
  query: CommandCardBrowseQuery,
): CommandCard[] {
  const matched = cards.filter(
    (card) =>
      matchesInitiative(card, query.initiative) &&
      matchesCommit(card, query.commit) &&
      matchesSupport(card, query.support, query.trait, query.unitTypeId) &&
      matchesCommand(card, query.command),
  );
  const sorted = matched.toSorted((left, right) =>
    compareCommandCards(query.sort, left, right),
  );
  return sorted;
}

/** The query with every filter open and its sort kept: what "Clear filters" leaves. */
function commandCardBrowseFiltersCleared(
  query: CommandCardBrowseQuery,
): CommandCardBrowseQuery {
  const cleared: CommandCardBrowseQuery = {
    ...openCommandCardBrowse,
    sort: query.sort,
  };
  return cleared;
}

/** Army composition order: higher initiative first, then name. */
function commandCardsInInitiativeOrder(
  cards: readonly CommandCard[],
): CommandCard[] {
  const sorted = cards.toSorted((left, right) => {
    const order = compareCommandCards('initiative-desc', left, right);
    return order;
  });
  return sorted;
}

export {
  openCommandCardBrowse,
  type CommandCardBrowseQuery,
  type CommandCardSort,
  type CommandCardInitiativeFilter,
  type CommandCardCommitFilter,
  type CommandCardSupportFilter,
  type CommandCardTraitFilter,
  type CommandCardCommandFilter,
  commandCardSortChoices,
  commandCardInitiativeChoices,
  commandCardCommitChoices,
  commandCardSupportChoices,
  commandCardTraitChoices,
  commandCardTraitChoicesForUnits,
  commandCardUnitChoicesForUnits,
  commandCardUnitTypeFromInput,
  commandCardCommandChoices,
  commandCardSortFromInput,
  commandCardInitiativeFromInput,
  commandCardCommitFromInput,
  commandCardSupportFromInput,
  commandCardTraitFromInput,
  commandCardCommandFromInput,
  browseCommandCards,
  commandCardBrowseActiveLabels,
  commandCardBrowseFiltersCleared,
  commandCardsInInitiativeOrder,
};
