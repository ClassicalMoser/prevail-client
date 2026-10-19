import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';

import { initiativeEdgeForSeat } from './initiativeEdgeForSeat';

describe('initiative edge for a seat', () => {
  it('puts your initiative on the near edge', () => {
    expect.hasAssertions();
    const human: PlayerSide = 'white';
    const edge = initiativeEdgeForSeat('white', human);

    expect(edge).toBe('you');
  }, 1000);

  it('puts the opponent initiative on the far edge', () => {
    expect.hasAssertions();
    const human: PlayerSide = 'white';
    const edge = initiativeEdgeForSeat('black', human);

    expect(edge).toBe('opponent');
  }, 1000);

  it('has no edge before a round side exists', () => {
    expect.hasAssertions();
    const human: PlayerSide = 'black';
    const edge = initiativeEdgeForSeat(undefined, human);

    expect(edge).toBeUndefined();
  }, 1000);
});
