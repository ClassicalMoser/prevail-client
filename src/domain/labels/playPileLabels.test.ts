import { cardStackAriaLabel, sideHandLabel } from './playPileLabels';

describe('sideHandLabel and cardStackAriaLabel functions', () => {
  it('pluralizes a side hand', () => {
    expect.hasAssertions();
    const label = sideHandLabel('black', 3);

    expect(label).toBe('Black hand, 3 cards');
  }, 1000);

  it('singularizes a one-card side hand', () => {
    expect.hasAssertions();
    const label = sideHandLabel('white', 1);

    expect(label).toBe('White hand, 1 card');
  }, 1000);

  it('names a pile with its label and count', () => {
    expect.hasAssertions();
    const label = cardStackAriaLabel('Discard', 2);

    expect(label).toBe('Discard: 2');
  }, 1000);
});
