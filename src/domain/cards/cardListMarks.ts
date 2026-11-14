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

/**
 * Which group of the row a fact sits in. Facts in one group belong together
 * and wrap together; the same group lines up down a list, under its heading.
 * - `initiative` — the card's initiative
 * - `commit` — the stats its commit boosts
 * - `traits` — a unit's traits
 * - `stats` — a unit's morale and printed stats
 * - `command` — the command, and what it changes for whom
 * - `support` — the units the card supports
 * - `round` — the round effect
 * - `count` — copies in an army
 * - `cost` — the cost, at the row's end
 */
type CardListGroup =
  | 'initiative'
  | 'commit'
  | 'traits'
  | 'stats'
  | 'command'
  | 'support'
  | 'round'
  | 'count'
  | 'cost';

/** The order the groups take across a row. */
const cardListGroupOrder: readonly CardListGroup[] = [
  'initiative',
  'commit',
  'traits',
  'stats',
  'command',
  'support',
  'round',
  'count',
  'cost',
];

/**
 * A group's heading, and what its facts are, which decides the room the
 * group takes in the row:
 * - `figure` — one number
 * - `figures` — up to `slots` icons or numbers, each in an equal cell
 * - `phrase` — words, which take the room that is left
 * `lead` is said before the facts where the list shows no headings, for a
 * group whose phrase would not say what it is.
 */
type CardListHeading =
  | { text: string; kind: 'figure'; lead?: undefined }
  | { text: string; kind: 'figures'; slots: number; lead?: undefined }
  | { text: string; kind: 'phrase'; lead?: string };

const headings: Record<CardListGroup, CardListHeading> = {
  initiative: { text: 'Initiative', kind: 'figure' },
  commit: { text: 'Commit', kind: 'figures', slots: 2 },
  traits: { text: 'Traits', kind: 'phrase' },
  stats: { text: 'Stats', kind: 'figures', slots: 8 },
  command: { text: 'Command', kind: 'phrase' },
  support: { text: 'Support', kind: 'phrase' },
  round: { text: 'Round effect', kind: 'phrase', lead: 'Round:' },
  count: { text: 'Copies', kind: 'figure' },
  cost: { text: 'Cost', kind: 'figure' },
};

/** The heading over a group, and the kind of facts it holds. */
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
 * Facts a unit row can show without opening the face: its traits in words,
 * then morale and each printed stat with its icon, including rout.
 */
const unitCardListMarks = (unit: UnitType, count?: number): CardListMark[] => {
  const stats: readonly [CardListIcon, string, number][] = [
    ['morale', 'Morale', unit.morale],
    ['attack', 'Attack', unit.stats.attack],
    ['range', 'Range', unit.stats.range],
    ['speed', 'Speed', unit.stats.speed],
    ['flexibility', 'Flexibility', unit.stats.flexibility],
    ['reverse', 'Reverse', unit.stats.reverse],
    ['retreat', 'Retreat', unit.stats.retreat],
    ['rout', 'Rout', unit.stats.rout],
  ];
  const marks: CardListMark[] = [];
  if (unit.traits.length > 0) {
    const traits = unit.traits.map((trait) => traitLabel(trait));
    marks.push({
      ...detail('traits', traits.join(' · ')),
      label: `Traits: ${traits.join(', ')}`,
    });
  }
  for (const [icon, name, value] of stats) {
    marks.push({
      role: 'stat',
      group: 'stats',
      icon,
      text: String(value),
      label: `${name} ${value}`,
    });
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
