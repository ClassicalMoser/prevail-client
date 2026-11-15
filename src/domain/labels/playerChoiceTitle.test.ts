import { playerChoiceTitle } from './playerChoiceTitle';

describe('playerChoiceTitle function', () => {
  it('names a known choice in words', () => {
    expect.hasAssertions();
    const title = playerChoiceTitle('chooseRoutDiscard');

    expect(title).toBe('Rout discard');
  }, 1000);

  it('spaces an unknown choice instead of showing the raw key', () => {
    expect.hasAssertions();
    // TODO(wrong): pins the guessed-title fallback DESIGN forbids; it should
    // go when `playerChoiceTitle` takes `PlayerChoiceType`.
    // `futureChoice` is not a rules choice, which is the point of the case.
    const title = playerChoiceTitle('futureChoice');

    expect(title).toBe('Future Choice');
  }, 1000);

  it('returns nothing when there is no choice', () => {
    expect.hasAssertions();
    const title = playerChoiceTitle();

    expect(title).toBeUndefined();
  }, 1000);
});
