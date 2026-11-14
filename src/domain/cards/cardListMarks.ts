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
 * Which part of a row a fact belongs to. A command row is its identity
 * (initiative, commit, cost, beside the name) and its effects (command,
 * round effect, support), which travel together. A unit row is its traits,
 * its stats in two halves that never split (offense: attack, range, speed,
 * flexibility; defense: reverse, retreat, rout, morale), its copies in an
 * army, and its cost.
 */
type CardListGroup =
  | 'initiative'
  | 'commit'
  | 'command'
  | 'round'
  | 'support'
  | 'traits'
  | 'offense'
  | 'defense'
  | 'count'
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
  commit: { text: 'Commit', lead: 'Commit' },
  command: { text: 'Command' },
  round: { text: 'Round effect', lead: 'Round' },
  support: { text: 'Support', lead: 'Support' },
  traits: { text: 'Traits' },
  offense: { text: 'Attack & move' },
  defense: { text: 'Defense & morale' },
  count: { text: 'Copies', lead: 'Copies' },
  cost: { text: 'Cost', lead: 'Cost' },
};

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
    ...(roundEffect === ''
      ? []
      : [
          {
            ...detail('round', roundEffect),
            label: `Round effect: ${roundEffect}`,
          },
        ]),
    detail('support', support),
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
 * then each stat with its icon, offense then defense, morale last.
 */
const unitCardListMarks = (unit: UnitType, count?: number): CardListMark[] => {
  const stats: readonly [CardListGroup, CardListIcon, string, number][] = [
    ['offense', 'attack', 'Attack', unit.stats.attack],
    ['offense', 'range', 'Range', unit.stats.range],
    ['offense', 'speed', 'Speed', unit.stats.speed],
    ['offense', 'flexibility', 'Flexibility', unit.stats.flexibility],
    ['defense', 'reverse', 'Reverse', unit.stats.reverse],
    ['defense', 'retreat', 'Retreat', unit.stats.retreat],
    ['defense', 'rout', 'Rout', unit.stats.rout],
    ['defense', 'morale', 'Morale', unit.morale],
  ];
  const marks: CardListMark[] = [];
  if (unit.traits.length > 0) {
    const traits = unit.traits.map((trait) => traitLabel(trait));
    marks.push({
      ...detail('traits', traits.join(' · ')),
      label: `Traits: ${traits.join(', ')}`,
    });
  }
  for (const [group, icon, name, value] of stats) {
    marks.push({
      role: 'stat',
      group,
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

export {
  type CardListGroup,
  type CardListHeading,
  cardListHeading,
  type CardListIcon,
  type CardListMark,
  type CardListRole,
  commandCardListMarks,
  unitCardListMarks,
};
