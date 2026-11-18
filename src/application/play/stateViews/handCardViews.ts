import type { CommandCard } from '@classicalmoser/prevail-rules/domain';
import type { PlayHandCardView } from '@ports';
import type { PlayHighlights } from '@selection';

/**
 * A hand as the hand strip draws it, the same at every table: each card with
 * the mark the seat's highlights give it (§4.1.2). A watch, where nobody
 * chooses, passes no highlights and every card is unmarked. Read by the seat's
 * `createHandCardsMemo` and by `useBotVsBotTable`.
 *
 * @param cards - The hand, as the rules hold it
 * @param highlights - The seat's highlights; omitted where nobody chooses
 * @returns One view per card, `'none'` where the card is not marked
 */
function handCardViews(
  cards: readonly CommandCard[],
  highlights?: PlayHighlights,
): PlayHandCardView[] {
  const views = cards.map((card) => {
    const marked = highlights?.cardIds[card.id];
    // A card the choice does not touch, or a table where nobody chooses,
    // draws unmarked.
    const highlight = marked === undefined ? 'none' : marked;
    const view: PlayHandCardView = { card, highlight };
    return view;
  });

  // The caller gets the hand in the rules' order, each card marked.
  return views;
}

export { handCardViews };
