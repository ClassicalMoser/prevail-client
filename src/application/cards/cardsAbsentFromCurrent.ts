import type { CardListItem } from '@classicalmoser/prevail-contracts';

/**
 * The name a catalog row is listed under. A row with no name is a card the
 * author has started and not yet titled, so it reads "Untitled". Read by the
 * card browser's authoring list.
 */
const cardListLabel = (item: CardListItem): string => {
  // A nameless row must still be listed, or the author could not open it.
  if (item.name === null || item.name === '') {
    return 'Untitled';
  }

  // The caller gets the name the author gave the card.
  return item.name;
};

/**
 * Rows from the authoring catalog that are not in the current published set.
 * A missing row is a draft, or a stored card the current schema did not accept.
 * Opening it loads the stored body and recovers it. The published card is a
 * different document and is not what the editor edits.
 */
// TODO(composition): a pure decision on catalog rows, specced, that lives in application only because the card browser page asks it; it belongs beside the other pure card rules (@cards or @authoring). Settle by moving it with its spec.
const cardsAbsentFromCurrent = (
  listed: readonly CardListItem[],
  currentIds: ReadonlySet<string>,
): CardListItem[] => {
  // The browser shows published cards from the current set elsewhere, so
  // this list holds only what the author could not otherwise reach.
  const absent = listed.filter((item) => !currentIds.has(item.id));

  // The list reads by name, so the author finds a card in the same place
  // each visit.
  const sorted = absent.toSorted((left, right) =>
    cardListLabel(left).localeCompare(cardListLabel(right)),
  );
  // The caller gets the cards to recover, sorted by the name shown.
  return sorted;
};

export { cardListLabel, cardsAbsentFromCurrent };
