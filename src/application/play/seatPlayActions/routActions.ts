import { toggleRoutDiscardCard } from '@selection';
import type { SeatPlayActionsDeps } from './types';
import { unlockDraft } from './unlockDraft';

/**
 * The handler for picking a hand card to pay a rout's Morale (§9.3.2). The last
 * card picked sends the discard, so there is no Confirm.
 */
export function createRoutActions(deps: SeatPlayActionsDeps): {
  onToggleRoutCard: (cardId: string) => void;
} {
  return {
    onToggleRoutCard: (cardId) => {
      // TODO(wrong): `unlockDraft` clears `pending` before the click is read, and the board is not disabled while a choice is pending, so a second click on a one-click choice passes the `pending` guard in `submitPlayerChoice` and sends the choice twice. Settle by releasing only when the click changes the draft, or by disabling the board while `choicePending`.
      unlockDraft(deps);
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
