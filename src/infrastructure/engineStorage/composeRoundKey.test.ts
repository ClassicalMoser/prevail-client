import { composeRoundKey } from './composeRoundKey';

describe('composeRoundKey function', () => {
  it('joins the game id and the round number', () => {
    expect.hasAssertions();
    const key = composeRoundKey('game-1', 3);

    expect(key).toBe('game-1::3');
  }, 1000);
});
