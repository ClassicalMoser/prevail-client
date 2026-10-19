import type {
  CommandCard,
  CommandType,
  StatModifier,
} from '@classicalmoser/prevail-rules/domain';

type CommandCardSort = 'initiative-desc' | 'initiative-asc' | 'name';

type CommandCardInitiativeFilter = 'any' | '1' | '2' | '3' | '4';

type CommandCardCommitFilter = 'any' | StatModifier;

type CommandCardSupportFilter = 'any' | 'generic' | 'trait' | 'unitType';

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
  command: CommandCardCommandFilter;
}

const openCommandCardBrowse: CommandCardBrowseQuery = {
  sort: 'initiative-desc',
  initiative: 'any',
  commit: 'any',
  support: 'any',
  command: 'any',
};

const commandCardSortChoices: readonly CommandCardBrowseChoice<CommandCardSort>[] =
  [
    { value: 'initiative-desc', label: 'Initiative, high to low' },
    { value: 'initiative-asc', label: 'Initiative, low to high' },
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

function commandCardCommandFromInput(
  value: string,
): CommandCardCommandFilter | undefined {
  return choiceValue(commandCardCommandChoices, value);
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
): boolean {
  if (support === 'any') {
    return true;
  }
  return card.unitSupport.supportType === support;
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
  const direction = sort === 'initiative-desc' ? -1 : 1;
  const byInitiative = (left.initiative - right.initiative) * direction;
  if (byInitiative !== 0) {
    return byInitiative;
  }
  return byName;
}

/**
 * Filter and sort the current command-card list for the browser.
 * Initiative ties break by name so the order stays stable.
 */
function browseCommandCards(
  cards: readonly CommandCard[],
  query: CommandCardBrowseQuery,
): CommandCard[] {
  const matched = cards.filter(
    (card) =>
      matchesInitiative(card, query.initiative) &&
      matchesCommit(card, query.commit) &&
      matchesSupport(card, query.support) &&
      matchesCommand(card, query.command),
  );
  const sorted = matched.toSorted((left, right) =>
    compareCommandCards(query.sort, left, right),
  );
  return sorted;
}

export {
  openCommandCardBrowse,
  type CommandCardBrowseQuery,
  type CommandCardSort,
  type CommandCardInitiativeFilter,
  type CommandCardCommitFilter,
  type CommandCardSupportFilter,
  type CommandCardCommandFilter,
  commandCardSortChoices,
  commandCardInitiativeChoices,
  commandCardCommitChoices,
  commandCardSupportChoices,
  commandCardCommandChoices,
  commandCardSortFromInput,
  commandCardInitiativeFromInput,
  commandCardCommitFromInput,
  commandCardSupportFromInput,
  commandCardCommandFromInput,
  browseCommandCards,
};
