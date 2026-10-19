import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';

import { boardOrientationForSeat } from './boardOrientation';

describe('board orientation for a seat', () => {
  it('turns the white seat 180° so its northern belt sits at the bottom', () => {
    expect.hasAssertions();
    const side: PlayerSide = 'white';
    const orientation = boardOrientationForSeat(side);

    expect(orientation).toBe('halfTurn');
  }, 1000);

  it('leaves the black seat on the canonical frame', () => {
    expect.hasAssertions();
    const side: PlayerSide = 'black';
    const orientation = boardOrientationForSeat(side);

    expect(orientation).toBe('canonical');
  }, 1000);
});
