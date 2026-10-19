import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';

import { initiativeForSeat } from './initiativeForSeat';

describe('initiative for a seat', () => {
  it('says you have initiative when the round side is yours', () => {
    expect.hasAssertions();
    const human: PlayerSide = 'white';
    const label = initiativeForSeat('white', human);

    expect(label).toBe('You have initiative');
  }, 1000);

  it('says the opponent has initiative when the round side is theirs', () => {
    expect.hasAssertions();
    const human: PlayerSide = 'white';
    const label = initiativeForSeat('black', human);

    expect(label).toBe('Opponent has initiative');
  }, 1000);

  it('says nothing before a round side exists', () => {
    expect.hasAssertions();
    const human: PlayerSide = 'black';
    const label = initiativeForSeat(undefined, human);

    expect(label).toBe('');
  }, 1000);
});
