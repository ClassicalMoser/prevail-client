import type {
  CommandCard,
  CommandType,
  StatModifier,
  Trait,
  UnitSupportType,
} from '@classicalmoser/prevail-rules/domain';
import {
  LEGAL_INITIATIVES,
  traits,
  unitSupportTypes,
} from '@classicalmoser/prevail-rules/domain';

// TODO(composition): this file does three jobs: the filter bar's vocabulary (the `*Choices` lists and `*FromInput` parsers), the matching and ordering of cards, and the words for the closed bar. Settle by deciding whether vocabulary and matching are one concern (a query) or two (a bar and a catalog).
/** How the browser orders command cards; ties always break by name. */
type CommandCardSort =
  | 'initiative-desc'
  | 'initiative-asc'
  | 'cost-desc'
  | 'cost-asc'
  | 'name';

/**
 * An initiative value to show (§3.1.7), written as its control writes it, or
 * every card.
 */
type CommandCardInitiativeFilter = 'any' | `${number}`;

/** A stat a card can be committed for (§8.2), or every card. */
type CommandCardCommitFilter = 'any' | StatModifier;

/** The kind of unit support a card grants (§10.4), or every card. */
type CommandCardSupportFilter = 'any' | UnitSupportType;

/** A trait a card's support names, or every card. Read only while support is trait. */
type CommandCardTraitFilter = 'any' | Trait;

/** Whether a card's command is a move or a shot (§4.3.1), or every card. */
type CommandCardCommandFilter = 'any' | CommandType;

/** One option in a filter control: the typed value and what the player reads. */
interface CommandCardBrowseChoice<TValue extends string> {
  /** The value the query holds when this option is picked. */
  value: TValue;
  /** The words the control shows for it. */
  label: string;
}

/**
 * Everything the card browser's bar holds: how to order and which cards to
 * keep. Owned by the browser page (and the army card browser) as a signal,
 * written from the bar's controls, and read by `browseCommandCards`.
 */
interface CommandCardBrowseQuery {
  /** How the kept cards are ordered. */
  sort: CommandCardSort;
  /** Keep only cards of this initiative. */
  initiative: CommandCardInitiativeFilter;
  /** Keep only cards committable for this stat. */
  commit: CommandCardCommitFilter;
  /** Keep only cards with this kind of support. */
  support: CommandCardSupportFilter;
  /** Used only while support is trait. Any other support ignores it. */
  trait: CommandCardTraitFilter;
  /** Used only while support is a specific unit. `'any'` is every unit-type card. */
  unitTypeId: string;
  /** Keep only cards whose command is this type. */
  command: CommandCardCommandFilter;
}

/** The query a fresh browser starts with: every card, highest initiative first. */
const openCommandCardBrowse: CommandCardBrowseQuery = {
  sort: 'initiative-desc',
  initiative: 'any',
  commit: 'any',
  support: 'any',
  trait: 'any',
  unitTypeId: 'any',
  command: 'any',
};

/** The orderings the sort control offers. */
const commandCardSortChoices: readonly CommandCardBrowseChoice<CommandCardSort>[] =
  [
    { value: 'initiative-desc', label: 'Initiative, high to low' },
    { value: 'initiative-asc', label: 'Initiative, low to high' },
    { value: 'cost-desc', label: 'Cost, high to low' },
    { value: 'cost-asc', label: 'Cost, low to high' },
    { value: 'name', label: 'Name' },
  ];

/** The initiative values the filter offers, one per value an army must hold (§3.1.7). */
const commandCardInitiativeChoices: readonly CommandCardBrowseChoice<CommandCardInitiativeFilter>[] =
  [
    { value: 'any', label: 'Any initiative' },
    ...LEGAL_INITIATIVES.map(
      (initiative): CommandCardBrowseChoice<CommandCardInitiativeFilter> => ({
        value: `${initiative}`,
        label: `${initiative}`,
      }),
    ),
  ];

// TODO(composition): this list repeats `statModifierChoices` in @authoring, which already pairs each commit stat with a label. Compared by reading both: the same five stats, this list adds 'any'. Settle by building it from the authoring list.
/** The commit stats the filter offers (§8.2), with "any" first. */
const commandCardCommitChoices: readonly CommandCardBrowseChoice<CommandCardCommitFilter>[] =
  [
    { value: 'any', label: 'Any commit' },
    { value: 'attack', label: 'Attack' },
    { value: 'range', label: 'Range' },
    { value: 'speed', label: 'Speed' },
    { value: 'flexibility', label: 'Flexibility' },
    { value: 'defense', label: 'Defense' },
  ];

// Keyed by the rules' support kinds, so a kind the rules add needs a label.
const supportFilterLabels: Record<UnitSupportType, string> = {
  generic: 'Any unit',
  trait: 'Trait',
  unitType: 'Unit',
};

/** The kinds of support the filter offers, with "any" first. */
const commandCardSupportChoices: readonly CommandCardBrowseChoice<CommandCardSupportFilter>[] =
  [
    { value: 'any', label: 'Any support' },
    ...unitSupportTypes.map(
      (kind): CommandCardBrowseChoice<CommandCardSupportFilter> => ({
        value: kind,
        label: supportFilterLabels[kind],
      }),
    ),
  ];

// TODO(composition): a second trait-to-words helper. `traitChoices` in @authoring (via `keyWords`) and `traitLabel` in cardListMarks name traits too; this one only capitalizes. Compared by reading: they agree for single-word traits. Settle by taking the label from `traitChoices`.
/** A trait key in capitals for the trait filter's options. */
const traitLabel = (trait: string): string => {
  const label = trait.charAt(0).toUpperCase() + trait.slice(1);
  return label;
};

/** One filter option per trait the rules know, in the rules' order. */
const listedTraitChoices = traits.map((trait) => {
  const choice: CommandCardBrowseChoice<CommandCardTraitFilter> = {
    value: trait,
    label: traitLabel(trait),
  };
  return choice;
});

/** The option that keeps cards whatever trait they name. */
const anyTraitChoice: CommandCardBrowseChoice<CommandCardTraitFilter> = {
  value: 'any',
  label: 'Any trait',
};

/** Every trait option, with "any" first, for the bar when no army narrows it. */
const commandCardTraitChoices: readonly CommandCardBrowseChoice<CommandCardTraitFilter>[] =
  [anyTraitChoice, ...listedTraitChoices];

/**
 * A unit as the browser needs to know it: enough to offer its traits and name
 * as filter options. Built by the army card browser from the army and catalog.
 */
interface CommandCardBrowseUnit {
  /** The unit type's id, the value a unit filter holds. */
  id: string;
  /** The unit type's printed name, the option's label. */
  name: string;
  /** The traits it carries, which the trait filter narrows to. */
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
  // With no unit chosen yet, a player may pick cards first, so every trait stays.
  if (units.length === 0) {
    const open = [...commandCardTraitChoices];
    // The caller gets the full list, as a copy it may keep.
    return open;
  }

  // A trait restriction can only help a unit that wears the trait, so only
  // traits in the army are worth offering.
  const present = new Set<Trait>();
  for (const unit of units) {
    for (const trait of unit.traits) {
      present.add(trait);
    }
  }

  // "any" is added back at the head below, so it is dropped from the scan.
  const listed = listedTraitChoices.filter((choice) => {
    const value = choice.value;
    if (value === 'any') {
      return false;
    }
    return present.has(value);
  });
  const choices = [anyTraitChoice, ...listed];
  // The caller gets "any trait" followed by the traits the army wears.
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
  // Once the army has units, only they can be supported; with none, the whole
  // catalog is offered so a player can start from the cards.
  const source = units.length > 0 ? units : catalog;
  const anyUnit: CommandCardBrowseChoice<string> = {
    value: 'any',
    label: 'Any unit',
  };
  // Options are read by name, so they are listed by name.
  const sorted = [...source].toSorted((left, right) =>
    left.name.localeCompare(right.name),
  );

  // The army may hold several copies of one type; the control lists it once.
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
  // The caller gets "any unit" followed by each unit type once, by name.
  return choices;
}

/**
 * A unit control's string as a unit filter value: `'any'`, or the id of a unit
 * in `units`. Answers undefined for an id the army does not hold, so a control
 * never writes a filter the bar cannot show.
 */
function commandCardUnitTypeFromInput(
  value: string,
  units: readonly CommandCardBrowseUnit[],
): string | undefined {
  // "any" is always a valid choice.
  if (value === 'any') {
    return 'any';
  }
  const match = units.find((unit) => unit.id === value);

  // The id is not a unit on offer, so the control's value is ignored.
  if (match === undefined) {
    return undefined;
  }

  // The caller gets the id of the unit chosen.
  return match.id;
}

/** The command types the filter offers: Move or Shoot (§4.3.1), with "any" first. */
const commandCardCommandChoices: readonly CommandCardBrowseChoice<CommandCardCommandFilter>[] =
  [
    { value: 'any', label: 'Move or shoot' },
    { value: 'movement', label: 'Move' },
    { value: 'rangedAttack', label: 'Shoot' },
  ];

/**
 * A control's string as the typed value of an option it offered. Answers
 * undefined for a string that is not an option, so the control never parses.
 */
function choiceValue<TValue extends string>(
  choices: readonly CommandCardBrowseChoice<TValue>[],
  value: string,
): TValue | undefined {
  const match = choices.find((choice) => choice.value === value);

  // Not an offered option: nothing to write into the query.
  if (match === undefined) {
    return undefined;
  }

  // The caller gets the option's typed value, narrowed from the string.
  return match.value;
}

/** The sort control's string as a sort, or undefined when it is not one. */
function commandCardSortFromInput(value: string): CommandCardSort | undefined {
  return choiceValue(commandCardSortChoices, value);
}

/** The initiative control's string as a filter value, or undefined when it is not one. */
function commandCardInitiativeFromInput(
  value: string,
): CommandCardInitiativeFilter | undefined {
  return choiceValue(commandCardInitiativeChoices, value);
}

/** The commit control's string as a filter value, or undefined when it is not one. */
function commandCardCommitFromInput(
  value: string,
): CommandCardCommitFilter | undefined {
  return choiceValue(commandCardCommitChoices, value);
}

/** The support control's string as a filter value, or undefined when it is not one. */
function commandCardSupportFromInput(
  value: string,
): CommandCardSupportFilter | undefined {
  return choiceValue(commandCardSupportChoices, value);
}

/** The trait control's string as a filter value, or undefined when it is not one. */
function commandCardTraitFromInput(
  value: string,
): CommandCardTraitFilter | undefined {
  const trait = choiceValue(commandCardTraitChoices, value);
  return trait;
}

/** The command control's string as a filter value, or undefined when it is not one. */
function commandCardCommandFromInput(
  value: string,
): CommandCardCommandFilter | undefined {
  return choiceValue(commandCardCommandChoices, value);
}

// TODO(composition): `choiceLabel` is written again in cardListMarks with a different shape (`?? value` on a `{ value, label }` list); same job, same fallback. Settle by one shared helper in @authoring beside its choices.
/**
 * The label of an option, so the closed bar reads as the open one does.
 * Answers the raw value when it is not an option.
 */
function choiceLabel<TValue extends string>(
  choices: readonly CommandCardBrowseChoice<TValue>[],
  value: TValue,
): string {
  const match = choices.find((choice) => choice.value === value);

  // The value is not an option, so the bar shows the value itself.
  if (match === undefined) {
    return value;
  }

  // The caller gets the words the open control uses for it.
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

  // Each narrowing filter is named so a player can see why cards are missing.
  if (query.initiative !== 'any') {
    const initiative = choiceLabel(
      commandCardInitiativeChoices,
      query.initiative,
    );
    labels.push(`Initiative ${initiative}`);
  }

  // A commit filter keeps only cards that can be lent for that stat (§8.2).
  if (query.commit !== 'any') {
    const commit = choiceLabel(commandCardCommitChoices, query.commit);
    labels.push(`Commit ${commit}`);
  }

  // The support filter is named by its most specific choice: a trait or unit
  // if one is picked, else the kind of support.
  if (query.support === 'trait' && query.trait !== 'any') {
    const trait = choiceLabel(commandCardTraitChoices, query.trait);
    labels.push(trait);
  } else if (query.support === 'unitType' && query.unitTypeId !== 'any') {
    const unit = unitChoices.find(
      (choice) => choice.value === query.unitTypeId,
    );
    // TODO(composition): a unit id the army no longer offers reads as the bare word "Unit"; the same fallback is in cardListMarks. Settle by whether a missing unit is a fault (throw) or an expected case.
    const name = unit === undefined ? 'Unit' : unit.label;
    labels.push(name);
  } else if (query.support !== 'any') {
    const support = choiceLabel(commandCardSupportChoices, query.support);
    labels.push(support);
  }

  // A command filter keeps only moves or only shots (§4.3.1).
  if (query.command !== 'any') {
    const command = choiceLabel(commandCardCommandChoices, query.command);
    labels.push(command);
  }

  // The caller gets one phrase per filter that is narrowing the catalog.
  return labels;
}

/** Whether a card's initiative (§4.1.3) is the one chosen. */
function matchesInitiative(
  card: CommandCard,
  initiative: CommandCardInitiativeFilter,
): boolean {
  // No initiative chosen: every card passes.
  if (initiative === 'any') {
    return true;
  }

  // The filter holds a string from its control; the card holds a number.
  return String(card.initiative) === initiative;
}

/** Whether the card can be committed for the stat chosen (§8.2). */
function matchesCommit(
  card: CommandCard,
  commit: CommandCardCommitFilter,
): boolean {
  // No commit stat chosen: every card passes.
  if (commit === 'any') {
    return true;
  }

  // A card names the stats it may be lent for (§8.2), in its `modifiers`.
  const included = card.modifiers.includes(commit);
  // The caller learns whether the card can be lent for that stat.
  return included;
}

/**
 * Whether the card's unit support (§10.4) is of the kind chosen and, if a trait
 * or a unit is also chosen, names that trait or unit.
 */
function matchesSupport(
  card: CommandCard,
  support: CommandCardSupportFilter,
  trait: CommandCardTraitFilter,
  unitTypeId: string,
): boolean {
  // No support chosen: every card passes.
  if (support === 'any') {
    return true;
  }

  // The card gives another kind of support, so it is not what was asked for.
  const unitSupport = card.unitSupport;
  if (unitSupport.supportType !== support) {
    return false;
  }

  // A trait is chosen: the card must support that very trait.
  if (support === 'trait' && trait !== 'any') {
    // TODO(composition): this re-check is for the type checker, since the line above already proved the type matches `support`; settle with a narrowing that needs no second test.
    if (unitSupport.supportType !== 'trait') {
      return false;
    }
    return unitSupport.trait === trait;
  }

  // A unit is chosen: the card must support that very unit type.
  if (support === 'unitType' && unitTypeId !== 'any') {
    // TODO(composition): same type-checker-only re-check as the trait case.
    if (unitSupport.supportType !== 'unitType') {
      return false;
    }
    return unitSupport.unitTypeId === unitTypeId;
  }

  // The kind matches and no trait or unit narrows it, so the card passes.
  return true;
}

/** Whether the card's command is the type chosen, a move or a shot (§4.3.1). */
function matchesCommand(
  card: CommandCard,
  command: CommandCardCommandFilter,
): boolean {
  // No command type chosen: every card passes.
  if (command === 'any') {
    return true;
  }

  // A card's one command (§4.3.1) is a move or a shot.
  return card.command.type === command;
}

/**
 * Order two cards by the chosen sort. Equal initiative or cost falls to name,
 * so the list never shuffles between renders.
 */
function compareCommandCards(
  sort: CommandCardSort,
  left: CommandCard,
  right: CommandCard,
): number {
  const byName = left.name.localeCompare(right.name);

  // Sorting by name has no tie to break.
  if (sort === 'name') {
    return byName;
  }

  // Initiative and cost sorts name the direction; high to low is descending.
  const descending = sort === 'initiative-desc' || sort === 'cost-desc';
  const direction = descending ? -1 : 1;
  const byCost = sort === 'cost-desc' || sort === 'cost-asc';
  const difference = byCost
    ? left.cost - right.cost
    : left.initiative - right.initiative;
  const order = difference * direction;

  // The two cards differ in the sorted value, so that decides.
  if (order !== 0) {
    return order;
  }

  // The sorted value ties; name decides, as the README promises.
  return byName;
}

/**
 * Filter and sort the current command-card list for the browser.
 * Initiative and cost ties break by name so the order stays stable.
 * Never throws; an empty list gives an empty list. Read by the card browser
 * page and the army card browser.
 */
function browseCommandCards(
  cards: readonly CommandCard[],
  query: CommandCardBrowseQuery,
): CommandCard[] {
  // A card stays only if it passes every filter; a filter left open passes all.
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
  // The caller gets the cards to show, in the order the player chose.
  return sorted;
}

/** The query with every filter open and its sort kept: what "Clear filters" leaves. */
function commandCardBrowseFiltersCleared(
  query: CommandCardBrowseQuery,
): CommandCardBrowseQuery {
  // The sort is how the player reads the list, not a filter, so it survives.
  const cleared: CommandCardBrowseQuery = {
    ...openCommandCardBrowse,
    sort: query.sort,
  };
  // The caller gets a query that keeps every card in the same order.
  return cleared;
}

/** Army composition order: higher initiative first, then name. */
// Read by the army composition panel, so the army's cards are laid out in the
// order the browser opens with.
function commandCardsInInitiativeOrder(
  cards: readonly CommandCard[],
): CommandCard[] {
  const sorted = cards.toSorted((left, right) => {
    const order = compareCommandCards('initiative-desc', left, right);
    return order;
  });
  // The caller gets a new list, so the army's own order is left as it was.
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
