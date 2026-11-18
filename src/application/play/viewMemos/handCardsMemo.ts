import type { PlayHandCardView } from '@ports';
import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';
import { handCardsFromState } from '@selection';
import { handCardViews } from '../stateViews/handCardViews';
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
  const handCards = createMemo((): PlayHandCardView[] =>
    handCardViews(
      handCardsFromState(args.gameState(), args.side()),
      highlights(),
    ),
  );
  return handCards;
}

export { createHandCardsMemo };
