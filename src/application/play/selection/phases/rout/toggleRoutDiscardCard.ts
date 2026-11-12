import {
  findOwnedPlayerCardState,
  PLAYER_CHOICE_EVENT_TYPE,
} from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  LegalPlayerChoiceOptions,
  PlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '@application/play/selection/core/types';

/**
 * Toggle a hand card in the rout discard. Once the number to discard is chosen
 * the choice is submitted. The event carries the cards themselves, so each
 * chosen id is looked up in the discarding player's hand.
 */
export function toggleRoutDiscardCard(
  options: LegalPlayerChoiceOptions,
  selection: SeatSelection,
  cardId: string,
  state: GameState | undefined,
): { selection: SeatSelection; submit?: PlayerChoiceEvent } {
  if (
    options.choiceType !== 'chooseRoutDiscard' ||
    selection.kind !== 'routDiscard'
  ) {
    return { selection };
  }
  if (!options.routDiscard.cardIds.includes(cardId)) {
    return { selection };
  }

  const selected = selection.selectedCardIds.includes(cardId)
    ? selection.selectedCardIds.filter((id) => id !== cardId)
    : [...selection.selectedCardIds, cardId];

  if (selected.length === options.routDiscard.numberToDiscard) {
    // The hand is the source of the cards; a view that cannot see it cannot submit.
    const hand =
      state === undefined
        ? undefined
        : findOwnedPlayerCardState(state.cardState, options.routDiscard.player)
            ?.inHand;
    const cards = (hand ?? []).filter((card) => selected.includes(card.id));
    if (cards.length !== selected.length) {
      return {
        selection: { kind: 'routDiscard', selectedCardIds: selected },
      };
    }
    return {
      selection: { kind: 'routDiscard', selectedCardIds: selected },
      submit: {
        eventType: PLAYER_CHOICE_EVENT_TYPE,
        choiceType: 'chooseRoutDiscard',
        player: options.routDiscard.player,
        cards,
      },
    };
  }

  return { selection: { kind: 'routDiscard', selectedCardIds: selected } };
}
