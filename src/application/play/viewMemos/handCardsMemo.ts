import type { PlayHandCardView } from '@ports';
import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';
import { handCardsFromState } from '@selection';
import type { PlayHighlights } from '@selection';
import type { SeatPlayViewMemoArgs } from './seatPlayViewMemoTypes';

/**
 * The seat's hand, with legal/selected marks copied off the highlight map.
 * A card with no mark is `'none'`. The component does not decide legality.
 */
function createHandCardsMemo(
  args: SeatPlayViewMemoArgs,
  highlights: Accessor<PlayHighlights>,
): Accessor<PlayHandCardView[]> {
  const handCards = createMemo((): PlayHandCardView[] => {
    // The seat sees its own hand only (§10.1).
    const cards = handCardsFromState(args.gameState(), args.side());

    // Which cards the choice owed may pick is decided with the board's
    // highlights, so the hand never has its own rule.
    const cardIds = highlights().cardIds;
    const views = cards.map((card) => {
      const marked = cardIds[card.id];
      const highlight = marked === undefined ? 'none' : marked;
      const view: PlayHandCardView = {
        card,
        highlight,
      };
      return view;
    });

    // The hand strip's cards, lit or not.
    return views;
  });
  return handCards;
}

export { createHandCardsMemo };
