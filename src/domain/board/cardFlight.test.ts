import { cardFlightsFromEvent } from './cardFlight';

describe('cardFlightsFromEvent function', () => {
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

  it('turns both slots on a reveal and retires both to the played pile', () => {
    expect.hasAssertions();

    const retire = cardFlightsFromEvent({
      eventType: 'gameEffect',
      effectType: 'cardsLeavePlay',
    });

    expect(retire).toStrictEqual([
      { kind: 'retire', side: 'white' },
      { kind: 'retire', side: 'black' },
    ]);
  }, 1000);

  it('has nothing for an event that moves no card', () => {
    expect.hasAssertions();

    expect(
      cardFlightsFromEvent({
        eventType: 'playerChoice',
        choiceType: 'issueCommands',
        player: 'white',
        allocation: { allocationType: 'units', units: [] },
      }),
    ).toStrictEqual([]);
  }, 1000);
});
