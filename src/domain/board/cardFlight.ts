import type {
  GameEffectEvent,
  PlayerChoiceEvent,
  PlayerSide,
  ProjectedPlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';

/**
 * A card travelling between places on the table.
 * `play`: from a hand into the in-play slot. `reveal`: the slot's card turns
 * over. `retire`: from the in-play slot onto the played pile, when the
 * rules clear the played cards (`discardPlayedCards`).
 * `cardId` names the hand card to fly from; it is absent when the card is
 * hidden from this viewer, and the flight starts from the hand as a whole.
 */
type CardFlight =
  | { kind: 'play'; side: PlayerSide; cardId?: string }
  | { kind: 'reveal'; side: PlayerSide }
  | { kind: 'retire'; side: PlayerSide };

/** Both players' cards move together at a reveal and at cleanup (§4.1.2, §4.5.1). */
const bothSides: readonly PlayerSide[] = ['white', 'black'];

/**
 * The card flights an event sets off.
 *
 * @param event - A player choice or game effect, before it is applied
 * @returns The flights, empty when the event moves no card on the table
 *
 * Never throws; an event that moves no card is an ordinary answer. Read by
 * `foldStreamEvent`, which queues the flights for the card table to animate.
 */
function cardFlightsFromEvent(
  event: PlayerChoiceEvent | ProjectedPlayerChoiceEvent | GameEffectEvent,
): CardFlight[] {
  if (event.eventType === 'playerChoice') {
    // Only choosing a card for the round moves one (§4.1.1); other choices do not.
    if (event.choiceType !== 'chooseCard') {
      return [];
    }

    // A card chosen secretly shows no face: the flight starts from the hand
    // as a whole when this viewer cannot see which card it was.
    const flight: CardFlight =
      event.card === 'hidden'
        ? { kind: 'play', side: event.player }
        : { kind: 'play', side: event.player, cardId: event.card.id };
    // The caller gets the one card going from hand to the play slot.
    return [flight];
  }

  // Both cards turn over together (§4.1.2).
  if (event.effectType === 'revealCards') {
    return bothSides.map((side): CardFlight => ({ kind: 'reveal', side }));
  }

  // At cleanup each in-play card goes to its owner's played pile (§4.5.1).
  if (event.effectType === 'discardPlayedCards') {
    return bothSides.map((side): CardFlight => ({ kind: 'retire', side }));
  }

  // Every other effect leaves the cards where they are.
  return [];
}

export { cardFlightsFromEvent };
export type { CardFlight };
