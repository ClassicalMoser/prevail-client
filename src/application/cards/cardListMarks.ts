import type {
  Command,
  CommandCard,
  StatModifier,
  UnitSupport,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';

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
 * One fact on a card row.
 * `text` is the visible word or number. `label` names the fact for assistive tech.
 */
interface CardListMark {
  role: CardListRole;
  icon: CardListIcon;
  text: string;
  label: string;
}

const commitLabel: Record<StatModifier, string> = {
  attack: 'Attack',
  range: 'Range',
  speed: 'Speed',
  flexibility: 'Flexibility',
  defense: 'Defense',
};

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
    const trait =
      support.trait.charAt(0).toUpperCase() + support.trait.slice(1);
    const text = `${trait} ×${support.count}`;
    return text;
  }
  const unitName = unitNames.get(support.unitTypeId) ?? 'Unit';
  const text = `${unitName} ×${support.count}`;
  return text;
}

/**
 * Facts a command-card row can show without opening the face.
 * Commit stats use the stat icons. Initiative, command, support, and cost
 * are words, because those marks have no icon file.
 */
const commandCardListMarks = (
  card: CommandCard,
  unitNames: ReadonlyMap<string, string>,
): CardListMark[] => {
  const commits = card.modifiers.map(
    (stat): CardListMark => ({
      role: 'commit',
      icon: stat,
      text: '',
      label: commitLabel[stat],
    }),
  );
  const command = commandText(card.command);
  const support = supportText(card.unitSupport, unitNames);
  const marks: CardListMark[] = [
    {
      role: 'initiative',
      icon: 'none',
      text: String(card.initiative),
      label: `Initiative ${card.initiative}`,
    },
    ...commits,
    { role: 'detail', icon: 'none', text: command, label: command },
    { role: 'detail', icon: 'none', text: support, label: support },
    {
      role: 'cost',
      icon: 'none',
      text: String(card.cost),
      label: `${card.cost} cost`,
    },
  ];
  return marks;
};

/**
 * Facts a unit row can show without opening the face.
 * Each printed stat uses its icon, including rout.
 */
const unitCardListMarks = (unit: UnitType, count?: number): CardListMark[] => {
  const stats = unit.stats;
  const marks: CardListMark[] = [
    {
      role: 'stat',
      icon: 'morale',
      text: String(unit.morale),
      label: `Morale ${unit.morale}`,
    },
    {
      role: 'stat',
      icon: 'attack',
      text: String(stats.attack),
      label: `Attack ${stats.attack}`,
    },
    {
      role: 'stat',
      icon: 'range',
      text: String(stats.range),
      label: `Range ${stats.range}`,
    },
    {
      role: 'stat',
      icon: 'speed',
      text: String(stats.speed),
      label: `Speed ${stats.speed}`,
    },
    {
      role: 'stat',
      icon: 'flexibility',
      text: String(stats.flexibility),
      label: `Flexibility ${stats.flexibility}`,
    },
    {
      role: 'stat',
      icon: 'reverse',
      text: String(stats.reverse),
      label: `Reverse ${stats.reverse}`,
    },
    {
      role: 'stat',
      icon: 'retreat',
      text: String(stats.retreat),
      label: `Retreat ${stats.retreat}`,
    },
    {
      role: 'stat',
      icon: 'rout',
      text: String(stats.rout),
      label: `Rout ${stats.rout}`,
    },
  ];
  if (count !== undefined) {
    marks.push({
      role: 'detail',
      icon: 'none',
      text: `×${count}`,
      label: `${count} copies`,
    });
  }
  marks.push({
    role: 'cost',
    icon: 'none',
    text: String(unit.cost),
    label: `${unit.cost} cost`,
  });
  return marks;
};

export {
  type CardListIcon,
  type CardListMark,
  type CardListRole,
  commandCardListMarks,
  unitCardListMarks,
};
