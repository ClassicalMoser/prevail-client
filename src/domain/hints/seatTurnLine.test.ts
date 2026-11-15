import { seatTurnLine } from './seatTurnLine';

describe('seatTurnLine function', () => {
  it('tells the seat its choice left while it waits for the server', () => {
    expect.hasAssertions();
    const line = seatTurnLine({
      pending: true,
      choiceTitle: 'Choose a card',
      waitHint: undefined,
    });

    expect(line).toBe('Choice sent. Waiting for the server.');
  }, 1000);

  it('says it is the seat’s turn and names the choice', () => {
    expect.hasAssertions();
    const line = seatTurnLine({
      pending: false,
      choiceTitle: 'Choose a card',
      waitHint: undefined,
    });

    expect(line).toBe('Your turn: Choose a card.');
  }, 1000);

  it('says what the seat waits for when no choice is owed', () => {
    expect.hasAssertions();
    const line = seatTurnLine({
      pending: false,
      choiceTitle: undefined,
      waitHint: 'Waiting for Black…',
    });

    expect(line).toBe('Waiting for Black…');
  }, 1000);

  it('says nothing when there is nothing to do or wait for', () => {
    expect.hasAssertions();
    const line = seatTurnLine({
      pending: false,
      choiceTitle: undefined,
      waitHint: undefined,
    });

    expect(line).toBeUndefined();
  }, 1000);
});
