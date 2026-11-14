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
 * own column. An order is what the card commands: the command, and the
 * support. Detail is the quiet caption. Stats and commits are icons.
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
  text: string;
  lead?: string;
}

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
  return statNames[stat];
}

/** The heading over a group, and its lead where there are no headings. */
function cardListHeading(group: CardListGroup): CardListHeading {
  return headings[group];
}

/**
 * One fact on a card row.
 * `text` is the visible word or number. `label` names the fact for assistive tech.
 */
interface CardListMark {
  role: CardListRole;
  group: CardListGroup;
  icon: CardListIcon;
  text: string;
  label: string;
  /** Which line of its group the mark is on, where a group has more than one (a command, then its effect). */
  line?: number;
}

/** A rules key in the words the authoring controls use for it, so a row and the editor agree. */
function choiceLabel<T extends string>(
  choices: readonly { value: T; label: string }[],
  value: T,
): string {
  return choices.find((choice) => choice.value === value)?.label ?? value;
}

const traitLabel = (trait: Trait): string => choiceLabel(traitChoices, trait);

/** The traits or unit cards an effect is restricted to, by name. Empty when it reaches any unit. */
function reachNames(
  restrictions: Restrictions,
  unitNames: ReadonlyMap<string, string>,
): string[] {
  if (restrictions.restrictionType === 'trait') {
    return restrictions.traitRestrictions.map((trait) => traitLabel(trait));
  }
  if (restrictions.restrictionType === 'unitType') {
    return restrictions.unitRestrictions.map(
      (id) => unitNames.get(id) ?? 'Unit',
    );
  }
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
  return [...changes, ...whom, ...within];
}

function commandText(command: Command): string {
  const typeLabel = command.type === 'movement' ? 'Move' : 'Shoot';
  const singular = command.size === 'units' ? 'unit' : 'line';
  const sizeLabel = command.number === 1 ? singular : `${singular}s`;
  const text = `${typeLabel} ${command.number} ${sizeLabel}`;
  return text;
}

function supportText(
  support: UnitSupport,
  unitNames: ReadonlyMap<string, string>,
): string {
  if (support.supportType === 'generic') {
    if (support.count <= 1) {
      return 'Any unit';
    }
    const text = `Any unit ×${support.count}`;
    return text;
  }
  if (support.supportType === 'trait') {
    const text = `${traitLabel(support.trait)} ×${support.count}`;
    return text;
  }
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
  const commits = card.modifiers.map(
    (stat): CardListMark => ({
      role: 'commit',
      group: 'commit',
      icon: stat,
      text: '',
      label: choiceLabel(statModifierChoices, stat),
    }),
  );
  const command = commandText(card.command);
  const commandEffect = effectMarks(
    'command',
    1,
    card.command.modifiers,
    card.command.restrictions,
    unitNames,
  );
  const support = supportText(card.unitSupport, unitNames);
  const roundEffect = effectMarks(
    'round',
    0,
    card.roundEffect.modifiers,
    card.roundEffect.restrictions,
    unitNames,
  );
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
    { ...detail('support', support), role: 'order' },
    {
      role: 'cost',
      group: 'cost',
      icon: 'none',
      text: String(card.cost),
      label: `${card.cost} cost`,
    },
  ];
  return marks;
};

/**
 * Facts a unit row can show without opening the face: its traits in words,
 * then each stat with its icon, morale last, then its army limit and cost.
 */
const unitCardListMarks = (unit: UnitType): CardListMark[] => {
  const value = (stat: CardListStat): number =>
    stat === 'morale' ? unit.morale : unit.stats[stat];
  const marks: CardListMark[] = [];
  if (unit.traits.length > 0) {
    const traits = unit.traits.map((trait) => traitLabel(trait));
    marks.push({
      ...detail('traits', traits.join(' · ')),
      label: `Traits: ${traits.join(', ')}`,
    });
  }
  for (const stat of cardListStats) {
    marks.push({
      role: 'stat',
      group: 'stat',
      icon: stat,
      text: String(value(stat)),
      label: `${cardListStatName(stat)} ${value(stat)}`,
    });
  }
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
