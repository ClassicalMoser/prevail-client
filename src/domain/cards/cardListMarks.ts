import type {
  Command,
  CommandCard,
  Modifier,
  Restrictions,
  Trait,
  UnitSupport,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import { modifierName, statModifierChoices, traitChoices } from '@authoring';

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
  | 'rout';

/**
 * Where a fact sits in the row.
 * Cost is its own column. Detail is the quiet caption. Stats and commits are icons.
 */
type CardListRole = 'initiative' | 'commit' | 'detail' | 'stat' | 'cost';

/** The stats a unit row shows, each in its own column, in the order the card prints them. */
const unitRowStats = [
  'morale',
  'attack',
  'range',
  'speed',
  'flexibility',
  'reverse',
  'retreat',
  'rout',
] as const;

type UnitRowStat = (typeof unitRowStats)[number];

/**
 * Which column of the row a fact sits in. Facts in one group belong together
 * and wrap together; the same group lines up down a list, under its heading.
 * - `initiative` — the card's initiative
 * - `commit` — the stats its commit boosts
 * - a unit stat (`morale`, `attack`, and the rest) — that stat
 * - `command` — the command, and what it changes for whom
 * - `traits` — a unit's traits
 * - `support` — the units the card supports
 * - `round` — the round effect
 * - `count` — copies in an army
 * - `cost` — the cost, at the row's end
 */
type CardListGroup =
  | 'initiative'
  | 'commit'
  | UnitRowStat
  | 'command'
  | 'traits'
  | 'support'
  | 'round'
  | 'count'
  | 'cost';

/** The order the groups take across a row. */
const cardListGroupOrder: readonly CardListGroup[] = [
  'initiative',
  'commit',
  ...unitRowStats,
  'command',
  'traits',
  'support',
  'round',
  'count',
  'cost',
];

/**
 * A column's heading, in words. `length` is how much room the group's facts take: `short` for a figure or
 * an icon, which sit side by side; `long` for a phrase, which takes a line
 * of its own where the row is narrow, led by the heading's words.
 */
interface CardListHeading {
  text: string;
  length: 'short' | 'long';
  /**
   * The heading of the set this group belongs to, such as a unit's "Stats".
   * A set shares one column until the list is wide, then each group takes
   * its own column under its own heading.
   */
  set?: string;
}

const statHeadingText: Record<UnitRowStat, string> = {
  morale: 'Morale',
  attack: 'Attack',
  range: 'Range',
  speed: 'Speed',
  flexibility: 'Flexibility',
  reverse: 'Reverse',
  retreat: 'Retreat',
  rout: 'Rout',
};

const wordHeadings: Record<
  Exclude<CardListGroup, UnitRowStat>,
  CardListHeading
> = {
  initiative: { text: 'Initiative', length: 'short' },
  commit: { text: 'Commit', length: 'short' },
  command: { text: 'Command', length: 'long' },
  traits: { text: 'Traits', length: 'long' },
  support: { text: 'Support', length: 'long' },
  round: { text: 'Round effect', length: 'long' },
  count: { text: 'Copies', length: 'short' },
  cost: { text: 'Cost', length: 'short' },
};

const isUnitRowStat = (group: CardListGroup): group is UnitRowStat =>
  (unitRowStats as readonly string[]).includes(group);

/** The heading over a group's column. */
function cardListHeading(group: CardListGroup): CardListHeading {
  if (isUnitRowStat(group)) {
    return { text: statHeadingText[group], length: 'short', set: 'Stats' };
  }
  return wordHeadings[group];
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
}

/** A rules key in the words the authoring controls use for it, so a row and the editor agree. */
function choiceLabel<T extends string>(
  choices: readonly { value: T; label: string }[],
  value: T,
): string {
  return choices.find((choice) => choice.value === value)?.label ?? value;
}

const traitLabel = (trait: Trait): string => choiceLabel(traitChoices, trait);

/** Which units an effect reaches: "Melee or Shock within 2". Empty when it reaches any. */
function restrictionsText(
  restrictions: Restrictions,
  unitNames: ReadonlyMap<string, string>,
): string {
  const parts: string[] = [];
  if (restrictions.restrictionType === 'trait') {
    parts.push(
      restrictions.traitRestrictions
        .map((trait) => traitLabel(trait))
        .join(' or '),
    );
  }
  if (restrictions.restrictionType === 'unitType') {
    parts.push(
      restrictions.unitRestrictions
        .map((id) => unitNames.get(id) ?? 'Unit')
        .join(' or '),
    );
  }
  if (restrictions.inspirationRangeRestriction >= 0) {
    parts.push(`within ${restrictions.inspirationRangeRestriction}`);
  }
  const text = parts.filter((part) => part !== '').join(' ');
  return text;
}

/** What an effect does and to whom: "Attack +1 · Melee within 2". Empty when it does nothing. */
function effectText(
  modifiers: readonly Modifier[],
  restrictions: Restrictions,
  unitNames: ReadonlyMap<string, string>,
): string {
  const changes = modifiers
    .map((modifier) => modifierName(modifier))
    .join(', ');
  const reach = restrictionsText(restrictions, unitNames);
  const text = [changes, reach].filter((part) => part !== '').join(' · ');
  return text;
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
 * the commit's stats as icons, the command, what the command changes and for
 * whom, the support, the round effect, and cost. A part the card leaves
 * empty has no mark.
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
  const commandEffect = effectText(
    card.command.modifiers,
    card.command.restrictions,
    unitNames,
  );
  const support = supportText(card.unitSupport, unitNames);
  const roundEffect = effectText(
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
    detail('command', command),
    ...(commandEffect === '' ? [] : [detail('command', commandEffect)]),
    detail('support', support),
    ...(roundEffect === ''
      ? []
      : [
          {
            ...detail('round', roundEffect),
            label: `Round effect: ${roundEffect}`,
          },
        ]),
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
 * Facts a unit row can show without opening the face.
 * Each printed stat uses its icon, including rout; then its traits in words.
 */
const unitCardListMarks = (unit: UnitType, count?: number): CardListMark[] => {
  const value = (stat: UnitRowStat): number =>
    stat === 'morale' ? unit.morale : unit.stats[stat];
  const marks: CardListMark[] = unitRowStats.map(
    (stat): CardListMark => ({
      role: 'stat',
      group: stat,
      icon: stat,
      text: String(value(stat)),
      label: `${statHeadingText[stat]} ${value(stat)}`,
    }),
  );
  if (unit.traits.length > 0) {
    marks.push(
      detail(
        'traits',
        unit.traits.map((trait) => traitLabel(trait)).join(' · '),
      ),
    );
  }
  if (count !== undefined) {
    marks.push({
      role: 'detail',
      group: 'count',
      icon: 'none',
      text: `×${count}`,
      label: `${count} copies`,
    });
  }
  marks.push({
    role: 'cost',
    group: 'cost',
    icon: 'none',
    text: String(unit.cost),
    label: `${unit.cost} cost`,
  });
  return marks;
};

/**
 * The groups a list's rows use, in row order, without cost: the columns its
 * facts take. A group no row in the list has takes no column.
 */
function cardListGroups(
  cards: readonly { marks: readonly CardListMark[] }[],
): CardListGroup[] {
  const present = new Set(
    cards.flatMap((card) => card.marks.map((mark) => mark.group)),
  );
  const groups = cardListGroupOrder.filter(
    (group) => group !== 'cost' && present.has(group),
  );
  return groups;
}

export {
  type CardListGroup,
  type CardListHeading,
  cardListGroups,
  cardListHeading,
  type CardListIcon,
  type CardListMark,
  type CardListRole,
  commandCardListMarks,
  unitCardListMarks,
};
