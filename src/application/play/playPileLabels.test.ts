import { describe, expect, it } from 'vite-plus/test';
import { cardStackAriaLabel, opponentHandLabel } from './playPileLabels';

describe('play pile labels', () => {
  it('pluralizes opponent hand cards', () => {
    expect.hasAssertions();
    const label = opponentHandLabel(3);

    expect(label).toBe('Opponent hand, 3 cards');
  }, 1000);

  it('singularizes a one-card opponent hand', () => {
    expect.hasAssertions();
    const label = opponentHandLabel(1);

    expect(label).toBe('Opponent hand, 1 card');
  }, 1000);

  it('names a pile with its label and count', () => {
    expect.hasAssertions();
    const label = cardStackAriaLabel('Discard', 2);

    expect(label).toBe('Discard: 2');
  }, 1000);
});
