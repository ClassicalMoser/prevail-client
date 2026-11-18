import { dockLayout, restingCentres } from './dockLayout';

// Five cards 100 px wide, each covering 40 px of the one before, in a
// 1000 px belt: the resting row is 340 px wide, from 330 to 670, so the
// centres run from 380 to 620.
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

    expect(cards.map((card) => card.centre)).toStrictEqual([
      380, 440, 500, 560, 620,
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
    expect(cards[2]?.centre).toBeCloseTo(500, 5);
  }, 1000);

  it('pushes the neighbours of a grown card apart', () => {
    expect.hasAssertions();
    const rest = dockLayout({ ...hand, focus: undefined });
    const grown = dockLayout({ ...hand, focus: 500 });
    const restGap = (rest[3]?.centre ?? 0) - (rest[1]?.centre ?? 0);
    const grownGap = (grown[3]?.centre ?? 0) - (grown[1]?.centre ?? 0);

    expect(grownGap).toBeGreaterThan(restGap);
  }, 1000);

  it('parts the cards beside the focus, and only those', () => {
    expect.hasAssertions();
    const cards = dockLayout({ ...hand, count: 7, width: 1400, focus: 700 });
    // How far each card's right edge runs past the next card's left edge.
    const covered = cards.slice(0, -1).map((card, index) => {
      const next = cards[index + 1];
      return next === undefined
        ? 0
        : card.centre + 50 * card.scale - (next.centre - 50 * next.scale);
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

  it('rests each card at its resting centre, as focus takes it', () => {
    expect.hasAssertions();
    const cards = dockLayout({ ...hand, focus: undefined });

    expect(cards.map((card) => card.centre)).toStrictEqual(
      restingCentres(hand),
    );
  }, 1000);
});
