import type {
  Command,
  CommandCard,
  Modifier,
  Restrictions,
  Trait,
  UnitSupport,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import {
  modifierName,
  signedModifierValue,
  statModifierChoices,
  traitChoices,
} from '@authoring';

/** Which local icon to draw. `none` is a text mark. */
// TODO(composition): this file does two jobs: the vocabulary of a row (icon, role, group types, the headings and stat names) and the building of a row's marks from a command card or a unit. Settle by deciding whether the vocabulary is the row's contract with the interface (and could sit beside it) or part of how marks are built.
type CardListIcon =
  | 'none'
  | 'attack'
  | 'range'
  | 'speed'
  | 'flexibility'
  | 'defense'
  | 'morale'
  | 'reverse'
  | 'retreat'
  | 'rout'
  | 'commander';

/**
 * What kind of fact a mark is, which decides how it is drawn. Cost is its
 * own column. An order is what the card commands: its command. Detail is the quiet caption. Stats and commits are icons.
 */
type CardListRole =
  | 'initiative'
  | 'commit'
  | 'order'
  | 'detail'
  | 'stat'
  | 'cost';

/**
 * Which part of a row a fact belongs to. A command row is its identity
 * (initiative, commit, cost, beside the name) and its effects (command,
 * round effect, support), which travel together. A unit row is its traits,
 * its stats (`stat`, eight equal cells: attack, range, speed, flexibility,
 * reverse, retreat, rout, morale), its army limit, and its cost.
 */
type CardListGroup =
  | 'initiative'
  | 'commit'
  | 'command'
  | 'round'
  | 'support'
  | 'traits'
  | 'stat'
  | 'limit'
  | 'cost';

/**
 * A group's heading, for a list wide enough to show headings, and its lead:
 * the word it carries where there are none, if its facts would not say what
 * they are on their own.
 */
interface CardListHeading {
  /** The heading over the group's column. */
  text: string;
  /** The word a row carries in place of a heading where there are none. */
  lead?: string;
}

/** The words for each group, shared by every list so a column reads alike everywhere. */
const headings: Record<CardListGroup, CardListHeading> = {
  initiative: { text: 'Initiative' },
  commit: { text: 'Commit' },
  command: { text: 'Command', lead: 'Command' },
  round: { text: 'Round effect', lead: 'Round' },
  support: { text: 'Support', lead: 'Support' },
  traits: { text: 'Traits' },
  stat: { text: 'Stats' },
  limit: { text: 'Limit', lead: 'Limit' },
  cost: { text: 'Cost', lead: 'Cost' },
};

/** The stats a unit row shows, in order, by the name a heading gives each. */
const statNames = {
  attack: 'Attack',
  range: 'Range',
  speed: 'Speed',
  flexibility: 'Flexibility',
  reverse: 'Reverse',
  retreat: 'Retreat',
  rout: 'Rout',
  morale: 'Morale',
} as const;

/** One of the eight stats a unit row shows. */
type CardListStat = keyof typeof statNames;

/** The stats in the order a unit row shows them, for the headings over their cells. */
const cardListStats: readonly CardListStat[] = [
  'attack',
  'range',
  'speed',
  'flexibility',
  'reverse',
  'retreat',
  'rout',
  'morale',
];

/** A stat's name, for its heading and its mark's label. */
function cardListStatName(stat: CardListStat): string {
  // The caller gets the one name the heading and the mark's label both use.
  return statNames[stat];
}

/** The heading over a group, and its lead where there are no headings. */
function cardListHeading(group: CardListGroup): CardListHeading {
  // The caller gets the group's heading and its lead; both are fixed per group.
  return headings[group];
}

/**
 * One fact on a card row.
 * `text` is the visible word or number. `label` names the fact for assistive tech.
 */
interface CardListMark {
  /** What kind of fact this is, which decides how the row draws it. */
  role: CardListRole;
  /** The part of the row it belongs to. */
  group: CardListGroup;
  /** The local icon beside the text, or none. */
  icon: CardListIcon;
  /** The visible word or number; empty for an icon alone. */
  text: string;
  /** The fact in words for assistive technology. */
  label: string;
  /** Which line of its group the mark is on, where a group has more than one (a command, then its effect). */
  line?: number;
}

/** A rules key in the words the authoring controls use for it, so a row and the editor agree. */
// TODO(composition): the same job as `choiceLabel` in browseCommandCards, which takes the same pairs. Settle by one helper beside the authoring choices.
function choiceLabel<T extends string>(
  choices: readonly { value: T; label: string }[],
  value: T,
): string {
  // The value itself stands in when no option carries it, so a row never
  // shows a blank where the rules add a value the authoring list lacks.
  return choices.find((choice) => choice.value === value)?.label ?? value;
}

/** A trait as the authoring controls word it, so the row and the editor agree. */
const traitLabel = (trait: Trait): string => choiceLabel(traitChoices, trait);

/** The traits or unit cards an effect is restricted to, by name. Empty when it reaches any unit. */
function reachNames(
  restrictions: Restrictions,
  unitNames: ReadonlyMap<string, string>,
): string[] {
  // A trait restriction needs every listed trait (§4.3.4); the row names them.
  if (restrictions.restrictionType === 'trait') {
    return restrictions.traitRestrictions.map((trait) => traitLabel(trait));
  }

  // A unit restriction names the types that may be ordered (§4.3.4).
  if (restrictions.restrictionType === 'unitType') {
    // TODO(composition): an id missing from `unitNames` reads as "Unit"; a card naming a unit nobody supplied is a fault, not a blank. Settle by whether the caller guarantees the map covers every restriction (then throw) or may not (then say so).
    return restrictions.unitRestrictions.map(
      (id) => unitNames.get(id) ?? 'Unit',
    );
  }

  // No restriction: the effect reaches any unit, so nothing is named.
  return [];
}

/**
 * An effect as marks on two lines, from `line`: its changes, each its stat's
 * icon and signed value; then whom it reaches in words, and its range as the
 * commander's icon and the distance. Empty when the effect does nothing.
 *
 * The lines stay apart where there is room and run together, with a
 * separator, where there is not; the row decides.
 */
function effectMarks(
  group: CardListGroup,
  line: number,
  modifiers: readonly Modifier[],
  restrictions: Restrictions,
  unitNames: ReadonlyMap<string, string>,
): CardListMark[] {
  // The stat changes lead, as icon and signed value, because they are what the
  // effect does (§4.3.8 for a command, §4.3.7 for a round effect).
  const changes = modifiers.map(
    (modifier): CardListMark => ({
      role: 'stat',
      group,
      line,
      icon: modifier.type,
      text: signedModifierValue(modifier.value),
      label: modifierName(modifier),
    }),
  );
  // Whom the effect reaches goes on the next line, since it qualifies the changes.
  const reach = reachNames(restrictions, unitNames);
  const whom: CardListMark[] =
    reach.length === 0
      ? []
      : [
          {
            role: 'detail',
            group,
            line: line + 1,
            icon: 'none',
            text: reach.join(' or '),
            label: `${reach.join(' or ')} units`,
          },
        ];
  // The inspiration range (§4.2.7) is measured from the commander; a negative
  // range is the printed "—", no restriction, and is not shown.
  // TODO(composition): `< 0` repeats the rules' `NO_INSPIRATION_RANGE` (-1, tested as `<=` in `unitMatchesInspirationRange`) as a literal; the rules export the constant. Settle by importing it.
  const range = restrictions.inspirationRangeRestriction;
  const within: CardListMark[] =
    range < 0
      ? []
      : [
          {
            role: 'stat',
            group,
            line: line + 1,
            icon: 'commander',
            text: String(range),
            label: `within ${range} of the commander`,
          },
        ];
  // The caller gets the changes, then whom they reach, then the range.
  return [...changes, ...whom, ...within];
}

/**
 * A card's command in words, as the row shows it ("Move 2 lines").
 */
// TODO(composition): the same sentence as `formatCommandLabel` in @stateViews, which words a `Command` for the table and choice lists. Compared by reading: the two agree on everything but the type, here "Shoot" (the rulebook's word, §4.3.1) and there "Ranged attack". Settle by one helper with the type word chosen by the caller, or by deciding the wording is meant to differ.
function commandText(command: Command): string {
  // A card's command is Move or Shoot (§4.3.1).
  const typeLabel = command.type === 'movement' ? 'Move' : 'Shoot';

  // The size is units or lines (§4.3.2, §4.3.3); a count of one is singular.
  const singular = command.size === 'units' ? 'unit' : 'line';
  const sizeLabel = command.number === 1 ? singular : `${singular}s`;
  const text = `${typeLabel} ${command.number} ${sizeLabel}`;
  // The caller gets what the card lets its player order.
  return text;
}

/**
 * A card's unit support in words ("Any unit ×2", "Velites ×1"): what the card
 * can account for when its owner rallies (§10.4).
 */
function supportText(
  support: UnitSupport,
  unitNames: ReadonlyMap<string, string>,
): string {
  // Generic support holds any unit; a count of one needs no multiplier.
  if (support.supportType === 'generic') {
    if (support.count <= 1) {
      return 'Any unit';
    }
    const text = `Any unit ×${support.count}`;
    return text;
  }

  // Trait support holds only units wearing that trait.
  if (support.supportType === 'trait') {
    const text = `${traitLabel(support.trait)} ×${support.count}`;
    return text;
  }

  // Otherwise the card names one unit type (the same fallback to "Unit" as
  // `reachNames`).
  const unitName = unitNames.get(support.unitTypeId) ?? 'Unit';
  const text = `${unitName} ×${support.count}`;
  return text;
}

/** A detail mark: a phrase read as written. */
const detail = (group: CardListGroup, text: string): CardListMark => ({
  role: 'detail',
  group,
  icon: 'none',
  text,
  label: text,
});

/**
 * Facts a command-card row can show without opening the face: initiative,
 * the commit's stats as icons, the command and, on a line under it, what it
 * changes and for whom, the round effect, the support, and cost. A part the
 * card leaves empty has no mark.
 */
const commandCardListMarks = (
  card: CommandCard,
  unitNames: ReadonlyMap<string, string>,
): CardListMark[] => {
  // The commit stats are icons only: a card may be lent for these stats (§8.2),
  // and an icon tells a player at a glance which.
  const commits = card.modifiers.map(
    (stat): CardListMark => ({
      role: 'commit',
      group: 'commit',
      icon: stat,
      text: '',
      label: choiceLabel(statModifierChoices, stat),
    }),
  );
  // The command's own modifiers sit on the line under it, since they apply
  // only to the units it orders (§4.3.8).
  const command = commandText(card.command);
  const commandEffect = effectMarks(
    'command',
    1,
    card.command.modifiers,
    card.command.restrictions,
    unitNames,
  );
  const support = supportText(card.unitSupport, unitNames);

  // The round effect is not an order and applies to every unit it reaches (§4.3.7),
  // so it is shown apart from the command, on line 0 of its own group.
  const roundEffect = effectMarks(
    'round',
    0,
    card.roundEffect.modifiers,
    card.roundEffect.restrictions,
    unitNames,
  );

  // The order is the row's reading order: what decides turn order, what the
  // card can be lent for, what it orders, what it does all round, what it holds, what it costs.
  const marks: CardListMark[] = [
    {
      role: 'initiative',
      group: 'initiative',
      icon: 'none',
      text: String(card.initiative),
      label: `Initiative ${card.initiative}`,
    },
    ...commits,
    { ...detail('command', command), role: 'order', line: 0 },
    ...commandEffect,
    ...roundEffect,
    detail('support', support),
    {
      role: 'cost',
      group: 'cost',
      icon: 'none',
      text: String(card.cost),
      label: `${card.cost} cost`,
    },
  ];
  // The caller gets the row's marks, one per fact, in reading order.
  return marks;
};

/**
 * Facts a unit row can show without opening the face: its traits in words,
 * then each stat with its icon, morale last, then its army limit and cost.
 */
const unitCardListMarks = (unit: UnitType): CardListMark[] => {
  // Morale is held on the unit itself, not among its stats.
  const value = (stat: CardListStat): number =>
    stat === 'morale' ? unit.morale : unit.stats[stat];
  const marks: CardListMark[] = [];

  // Traits come first because card restrictions and support name them (§4.3.4);
  // a unit with none has no traits mark.
  if (unit.traits.length > 0) {
    const traits = unit.traits.map((trait) => traitLabel(trait));
    marks.push({
      ...detail('traits', traits.join(' · ')),
      label: `Traits: ${traits.join(', ')}`,
    });
  }

  // The eight stats follow in the fixed order the column headings use, so a
  // cell lines up under its heading across rows.
  for (const stat of cardListStats) {
    marks.push({
      role: 'stat',
      group: 'stat',
      icon: stat,
      text: String(value(stat)),
      label: `${cardListStatName(stat)} ${value(stat)}`,
    });
  }

  // The limit caps copies in an army (§3.1); cost is spent from its budget.
  marks.push(
    {
      role: 'detail',
      group: 'limit',
      icon: 'none',
      text: String(unit.limit),
      label: `Limit ${unit.limit} per army`,
    },
    {
      role: 'cost',
      group: 'cost',
      icon: 'none',
      text: String(unit.cost),
      label: `${unit.cost} cost`,
    },
  );
  // The caller gets the row's marks: traits, the eight stats, limit, cost.
  return marks;
};

export {
  cardListStatName,
  cardListStats,
  type CardListStat,
  type CardListGroup,
  type CardListHeading,
  cardListHeading,
  type CardListIcon,
  type CardListMark,
  type CardListRole,
  commandCardListMarks,
  unitCardListMarks,
};
