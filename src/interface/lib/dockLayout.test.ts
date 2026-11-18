import { dockLayout } from './dockLayout';

// Five cards 100 px wide, each covering 40 px of the one before, in a
// 1000 px belt: the resting row is 340 px wide, from 330 to 670.
const hand = {
  count: 5,
  face: 100,
  overlap: 0.4,
  magnify: 2,
  radius: 150,
  width: 1000,
};

describe('dockLayout function', () => {
  it('lays a hand at rest centred, every card its own size', () => {
    expect.hasAssertions();
    const cards = dockLayout({ ...hand, focus: undefined });

    expect(cards.map((card) => card.left)).toStrictEqual([
      330, 390, 450, 510, 570,
    ]);
    expect(cards.every((card) => card.scale === 1)).toBe(true);
  }, 1000);

  it('grows the card under the focus fully and leaves far ones at rest', () => {
    expect.hasAssertions();
    // The middle card's centre is at 500; the first card's, 120 px off, is
    // out of a 110 px reach.
    const cards = dockLayout({ ...hand, radius: 110, focus: 500 });

    expect(cards[2]?.scale).toBe(2);
    expect(cards[0]?.scale).toBe(1);
  }, 1000);

  it('keeps the point under the focus where it was at rest', () => {
    expect.hasAssertions();
    const cards = dockLayout({ ...hand, focus: 500 });
    const middle = cards[2];
    const centre =
      middle === undefined ? 0 : middle.left + (100 * middle.scale) / 2;

    expect(centre).toBeCloseTo(500, 5);
  }, 1000);

  it('pushes the neighbours of a grown card apart', () => {
    expect.hasAssertions();
    const rest = dockLayout({ ...hand, focus: undefined });
    const grown = dockLayout({ ...hand, focus: 500 });
    const restGap = (rest[3]?.left ?? 0) - (rest[1]?.left ?? 0);
    const grownGap = (grown[3]?.left ?? 0) - (grown[1]?.left ?? 0);

    expect(grownGap).toBeGreaterThan(restGap);
  }, 1000);

  it('parts the cards beside the focus, and only those', () => {
    expect.hasAssertions();
    const cards = dockLayout({ ...hand, count: 7, width: 1400, focus: 700 });
    // How far each card's right edge runs past the next card's left edge.
    const covered = cards.slice(0, -1).map((card, index) => {
      const next = cards[index + 1];
      return next === undefined ? 0 : card.left + 100 * card.scale - next.left;
    });

    expect(covered.map((amount) => amount > 0.001)).toStrictEqual([
      true,
      true,
      false,
      false,
      true,
      true,
    ]);
  }, 1000);
});
