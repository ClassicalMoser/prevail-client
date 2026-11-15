import {
  findOwnedPlayerCardState,
  PLAYER_CHOICE_EVENT_TYPE,
} from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  LegalPlayerChoiceOptions,
  PlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '@selection/core/types/seatSelection';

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
  // The draft and options are not a rout discard, so the click has no use.
  if (
    options.choiceType !== 'chooseRoutDiscard' ||
    selection.kind !== 'routDiscard'
  ) {
    return { selection };
  }

  // A card that is not on the rules' list cannot pay (§9.3.2); the click does
  // nothing.
  if (!options.routDiscard.cardIds.includes(cardId)) {
    return { selection };
  }

  // A card clicked again is put back; a new one is added.
  const selected = selection.selectedCardIds.includes(cardId)
    ? selection.selectedCardIds.filter((id) => id !== cardId)
    : [...selection.selectedCardIds, cardId];

  // The discard is exactly the Morale owed (§9.3.2), so reaching the number
  // sends it with no Confirm.
  if (selected.length === options.routDiscard.numberToDiscard) {
    // The hand is the source of the cards; a view that cannot see it cannot submit.
    const hand =
      state === undefined
        ? undefined
        : findOwnedPlayerCardState(state.cardState, options.routDiscard.player)
            ?.inHand;
    // The event carries the cards themselves (a discard is face up), so each
    // chosen id must be found in the hand.
    const cards = (hand ?? []).filter((card) => selected.includes(card.id));

    // TODO(wrong): a silent no-send. The player's own hand is always visible to the seat, so a chosen id missing from it (or no snapshot) is a fault, and this leaves the player with the right number picked and nothing sent. A question that should not be asked throws (DESIGN, "Faults and absence"); settle by throwing, naming the missing card or snapshot.
    if (cards.length !== selected.length) {
      // The picks stay but nothing is sent.
      return {
        selection: { kind: 'routDiscard', selectedCardIds: selected },
      };
    }
    // The right number of cards is chosen, so the discard is sent as the rules
    // will check it.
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

  // Fewer or more than the Morale owed: the draft keeps the picks and nothing
  // is sent.
  return { selection: { kind: 'routDiscard', selectedCardIds: selected } };
}
