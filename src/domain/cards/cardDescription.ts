import type {
  CommandCard,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import {
  cardListHeading,
  commandCardListMarks,
  unitCardListMarks,
} from './cardListMarks';
import type { CardListGroup, CardListMark } from './cardListMarks';

/**
 * The parts of a card whose marks do not say on their own which part they
 * are: a commit's "Attack" and a round effect's "Attack +1" read alike. Their
 * marks are said under the part's heading.
 */
const headedGroups: ReadonlySet<CardListGroup> = new Set<CardListGroup>([
  'commit',
  'command',
  'round',
  'support',
]);

/**
 * A card's text in words, from the marks its list row shows: each part in
 * order, a part whose marks need it under its heading ("Command: Move 2 units,
 * Attack +1"), the rest by their own labels ("Initiative 3"). The words the
 * card's image carries, for a reader who cannot see it (WCAG 1.1.1).
 *
 * @param marks - The card's row marks, in the row's order
 * @returns One sentence per part, joined
 */
function describeMarks(marks: readonly CardListMark[]): string {
  const parts: { group: CardListGroup; labels: string[] }[] = [];
  for (const mark of marks) {
    const last = parts.at(-1);
    // A mark with no words (none today) adds nothing to say.
    if (mark.label === '') {
      continue;
    }
    if (last !== undefined && last.group === mark.group) {
      last.labels.push(mark.label);
    } else {
      parts.push({ group: mark.group, labels: [mark.label] });
    }
  }
  const sentences = parts.map(({ group, labels }) => {
    const said = labels.join(', ');
    // The heading says which part these marks belong to.
    if (headedGroups.has(group)) {
      return `${cardListHeading(group).text}: ${said}`;
    }
    return said;
  });

  // The caller gets the card read part by part.
  return sentences.join('. ');
}

/**
 * A command card's text in words, naming the unit types it reaches from
 * `unitNames`. Read by the game views, so every table's cards carry it.
 */
function commandCardDescription(
  card: CommandCard,
  unitNames: ReadonlyMap<string, string>,
): string {
  const description = describeMarks(commandCardListMarks(card, unitNames));
  return description;
}

/** A unit card's text in words: traits, stats, limit and cost. */
function unitCardDescription(unit: UnitType): string {
  const description = describeMarks(unitCardListMarks(unit));
  return description;
}

export { commandCardDescription, unitCardDescription };
