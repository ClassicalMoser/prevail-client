import type { CardListItem } from '@classicalmoser/prevail-contracts';

const cardListLabel = (item: CardListItem): string => {
  if (item.name === null || item.name === '') {
    return 'Untitled';
  }
  return item.name;
};

/**
 * Rows from the authoring catalog that are not in the current published set.
 * A missing row is a draft, or a stored card the current schema did not accept.
 * Opening it loads the stored body and recovers it. The published card is a
 * different document and is not what the editor edits.
 */
const cardsAbsentFromCurrent = (
  listed: readonly CardListItem[],
  currentIds: ReadonlySet<string>,
): CardListItem[] => {
  const absent = listed.filter((item) => !currentIds.has(item.id));
  const sorted = absent.toSorted((left, right) =>
    cardListLabel(left).localeCompare(cardListLabel(right)),
  );
  return sorted;
};

export { cardListLabel, cardsAbsentFromCurrent };
