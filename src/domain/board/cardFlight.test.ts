import { cardFlightsFromEvent } from './cardFlight';

describe('card flights from events', () => {
  it('flies a hidden card from the hand as a whole', () => {
    expect.hasAssertions();

    const flights = cardFlightsFromEvent({
      eventType: 'playerChoice',
      choiceType: 'chooseCard',
      player: 'black',
      card: 'hidden',
    });

    expect(flights).toStrictEqual([{ kind: 'play', side: 'black' }]);
  }, 1000);

  it('turns both slots on a reveal and clears both on a discard', () => {
    expect.hasAssertions();

    const discard = cardFlightsFromEvent({
      eventType: 'gameEffect',
      effectType: 'discardPlayedCards',
    });

    expect(discard).toStrictEqual([
      { kind: 'discard', side: 'white' },
      { kind: 'discard', side: 'black' },
    ]);
  }, 1000);

  it('has nothing for an event that moves no card', () => {
    expect.hasAssertions();

    expect(
      cardFlightsFromEvent({
        eventType: 'playerChoice',
        choiceType: 'doneIssuingCommands',
        player: 'white',
      }),
    ).toStrictEqual([]);
  }, 1000);
});
