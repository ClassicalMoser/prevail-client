import type { CardListItem } from '@classicalmoser/prevail-contracts';

/**
 * The catalog row for a card id. A `find*`: an id the catalog does not list,
 * or a catalog not yet loaded, answers undefined and is not a fault. Read only
 * by `useCardEditor`, which decides from the absence whether the card is new,
 * missing or still loading.
 */
// TODO(composition): a one-line pure lookup in application; it belongs with the other catalog-row decisions in `cardEditorLoad`, or inline. Settle by moving it beside them.
export function findCardListItem(
  cards: CardListItem[] | undefined,
  id: string,
): CardListItem | undefined {
  // The caller gets the row, or nothing while the catalog is unloaded or the
  // id is not in it.
  return cards?.find((card) => card.id === id);
}
