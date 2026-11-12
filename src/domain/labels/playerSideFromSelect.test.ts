import { playerSideFromSelect } from './playerSideFromSelect';

/** The side `<select>` yields a string. Only the two seats are meaningful. */
describe('player side from a select', () => {
  it('keeps white and black and treats anything else as white', () => {
    expect.hasAssertions();
    const white = playerSideFromSelect('white');
    const black = playerSideFromSelect('black');
    const other = playerSideFromSelect('east');

    expect(white).toBe('white');
    expect(black).toBe('black');
    expect(other).toBe('white');
  }, 1000);
});
