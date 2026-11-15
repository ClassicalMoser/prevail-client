import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';

import {
  boardOrientationForSeat,
  initiativeScreenEdge,
} from './boardOrientation';

describe('boardOrientationForSeat function', () => {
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

describe('initiativeScreenEdge function', () => {
  it('puts black at the bottom on the canonical frame', () => {
    expect.hasAssertions();
    const black = initiativeScreenEdge('black', 'canonical');
    const white = initiativeScreenEdge('white', 'canonical');

    expect(black).toBe('near');
    expect(white).toBe('far');
  }, 1000);

  it('puts white at the bottom after the half turn', () => {
    expect.hasAssertions();
    const white = initiativeScreenEdge('white', 'halfTurn');
    const black = initiativeScreenEdge('black', 'halfTurn');

    expect(white).toBe('near');
    expect(black).toBe('far');
  }, 1000);

  it('has no edge before a round side exists', () => {
    expect.hasAssertions();
    const edge = initiativeScreenEdge(undefined, 'canonical');

    expect(edge).toBeUndefined();
  }, 1000);
});
