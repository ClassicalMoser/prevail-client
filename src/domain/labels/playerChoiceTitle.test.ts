import { playerChoiceTitle } from './playerChoiceTitle';

describe('playerChoiceTitle function', () => {
  it('names a known choice in words', () => {
    expect.hasAssertions();
    const title = playerChoiceTitle('chooseRoutDiscard');

    expect(title).toBe('Rout discard');
  }, 1000);
});
