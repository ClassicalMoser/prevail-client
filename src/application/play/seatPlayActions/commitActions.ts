import { choiceListItems, commitRefuseEvent } from '@selection';
import type { SeatPlayActionsDeps } from './types';

/**
 * The handlers for a commitment (§8): decline it, or commit the hand card the
 * player picked. Either one is the whole choice, so it is sent at once.
 */
export function createCommitActions(deps: SeatPlayActionsDeps): {
  onRefuseCommit: () => void;
  onChooseCardId: (cardId: string) => void;
} {
  return {
    onRefuseCommit: () => {
      // Commitment is optional (§8.3); the rules list a decline beside the
      // cards.
      const event = commitRefuseEvent(deps.legalOptions());
      // TODO(wrong): a soft second guard behind the gate `canRefuseCommit` (`choiceGatesMemo`), which enables the control only when this event exists. Settle by throwing when the event is missing.
      if (event !== undefined) {
        deps.submit(event);
      }
    },
    onChooseCardId: (cardId) => {
      // The hand card clicked must be one of the cards the rules offered for
      // this choice.
      const item = choiceListItems(deps.legalOptions()).find(
        (c) => c.id === cardId,
      );

      // A fair absence: the hand shows every card, and a card the rules did not
      // offer (committed elsewhere, in play: §4.1.6, §8.6) is simply not a
      // choice, so the click does nothing.
      if (item !== undefined) {
        deps.submit(item.event);
      }
    },
  };
}
