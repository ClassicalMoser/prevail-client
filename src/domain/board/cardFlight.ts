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

const bothSides: readonly PlayerSide[] = ['white', 'black'];

/**
 * The card flights an event sets off.
 *
 * @param event - A player choice or game effect, before it is applied
 * @returns The flights, empty when the event moves no card on the table
 */
function cardFlightsFromEvent(
  event: PlayerChoiceEvent | ProjectedPlayerChoiceEvent | GameEffectEvent,
): CardFlight[] {
  if (event.eventType === 'playerChoice') {
    if (event.choiceType !== 'chooseCard') {
      return [];
    }
    const flight: CardFlight =
      event.card === 'hidden'
        ? { kind: 'play', side: event.player }
        : { kind: 'play', side: event.player, cardId: event.card.id };
    return [flight];
  }
  if (event.effectType === 'revealCards') {
    return bothSides.map((side): CardFlight => ({ kind: 'reveal', side }));
  }
  if (event.effectType === 'discardPlayedCards') {
    return bothSides.map((side): CardFlight => ({ kind: 'retire', side }));
  }
  return [];
}

export { cardFlightsFromEvent };
export type { CardFlight };
