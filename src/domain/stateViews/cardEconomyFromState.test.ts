import { tempCommandCards } from '@classicalmoser/prevail-rules/sampleValues';
import {
  createEmptyGameState,
  projectGameStateForVisibility,
} from '@classicalmoser/prevail-rules/domain';
import type { AuthoritativeGameState } from '@classicalmoser/prevail-rules/domain';

import {
  cardEconomyFromState,
  formatCardEconomyMeter,
} from './cardEconomyFromState';

// The piles get distinct sizes per place and per side, so a count read from
// the wrong pile or the wrong side fails; sample cards are enough since only
// lengths are counted.
const withAuthoritativePiles = (): AuthoritativeGameState => {
  const base = createEmptyGameState('mini');
  const cardState = base.cardState;
  // Empty games are authoritative. Keep their absent awaiting/in-play cards,
  // which the rules package stores as null, and only replace the piles under test.
  if (cardState.visibility !== 'authoritative') {
    throw new Error('expected authoritative empty state');
  }
  return {
    ...base,
    cardState: {
      visibility: 'authoritative',
      white: {
        ...cardState.white,
        inHand: [tempCommandCards[0], tempCommandCards[1]],
        played: [tempCommandCards[2]],
        discarded: [tempCommandCards[3]],
        burnt: [],
      },
      black: {
        ...cardState.black,
        inHand: [tempCommandCards[0]],
        played: [],
        discarded: [],
        burnt: [tempCommandCards[1], tempCommandCards[2]],
      },
    },
  };
};

describe('cardEconomyFromState function', () => {
  it('returns zeros when state is missing', () => {
    expect.hasAssertions();
    expect(cardEconomyFromState()).toStrictEqual({
      white: { hand: 0, played: 0, discarded: 0, burnt: 0 },
      black: { hand: 0, played: 0, discarded: 0, burnt: 0 },
    });
  }, 1000);

  it('counts piles under authoritative visibility', () => {
    expect.hasAssertions();
    const state = withAuthoritativePiles();
    expect(cardEconomyFromState(state)).toStrictEqual({
      white: { hand: 2, played: 1, discarded: 1, burnt: 0 },
      black: { hand: 1, played: 0, discarded: 0, burnt: 2 },
    });
  }, 1000);

  it('counts a hidden side by pile length', () => {
    expect.hasAssertions();
    const state = projectGameStateForVisibility(
      withAuthoritativePiles(),
      'whiteSeen',
    );
    expect(cardEconomyFromState(state)).toStrictEqual({
      white: { hand: 2, played: 1, discarded: 1, burnt: 0 },
      black: { hand: 1, played: 0, discarded: 0, burnt: 2 },
    });
  }, 1000);
});

describe('formatCardEconomyMeter function', () => {
  it('formats compact meter copy', () => {
    expect.hasAssertions();
    expect(
      formatCardEconomyMeter({
        hand: 4,
        played: 2,
        discarded: 1,
        burnt: 0,
      }),
    ).toBe('Hand 4 · Played 2 · Discard 1 · Burnt 0');
  }, 1000);
});
