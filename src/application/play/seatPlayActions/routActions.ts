import { toggleRoutDiscardCard } from '@selection';
import type { SeatPlayActionsDeps } from './types';

/**
 * The handler for picking a hand card to pay a rout's Morale (§9.3.2). The last
 * card picked sends the discard, so there is no Confirm.
 */
export function createRoutActions(deps: SeatPlayActionsDeps): {
  onToggleRoutCard: (cardId: string) => void;
} {
  return {
    onToggleRoutCard: (cardId) => {
      const options = deps.legalOptions();

      // TODO(wrong): a soft guard behind a gate another layer owns. `activateHandCard` routes here only under a rout-discard choice, which has options. Settle by throwing.
      if (options === undefined) {
        return;
      }

      // The card is added to or taken out of the discard; the count owed
      // decides when it is sent.
      const result = toggleRoutDiscardCard(
        options,
        deps.selection(),
        cardId,
        deps.gameState(),
      );

      // The draft with the card picked or put back.
      deps.setSelection(result.selection);

      // The card that makes the count owed sends the discard.
      if (result.submit !== undefined) {
        deps.submit(result.submit);
      }
    },
  };
}
