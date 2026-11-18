import {
  cardTransform,
  farHandCut,
  handReach,
  handSizes,
  nearestCard,
} from './handFan';
import type { DockCard } from './dockLayout';

// A 900 px row with a 70 px band, beside a board of 40 px squares, in a
// window 900 px tall.
const room = {
  count: 12,
  width: 900,
  band: 70,
  square: 40,
  windowHeight: 900,
};

describe('handSizes function', () => {
  it('sizes a card at rest to show the top seven-twelfths in its band', () => {
    expect.hasAssertions();
    const sizes = handSizes(room);

    // The band would show 70 × 12 / 7 = 120 px well; the board's 2.32
    // squares, 92.8 px, are the narrower limit.
    expect(sizes.face).toBeCloseTo(92.8, 5);
    expect(sizes.peek).toBe(70);
  }, 1000);

  it('shows all of a card that is shorter than its band', () => {
    expect.hasAssertions();
    const sizes = handSizes({ ...room, band: 200 });

    expect(sizes.peek).toBeCloseTo(sizes.height, 5);
  }, 1000);

  it('grows a card wide enough to read', () => {
    expect.hasAssertions();
    const sizes = handSizes(room);

    expect(sizes.face * sizes.magnify).toBeGreaterThanOrEqual(176);
  }, 1000);
});

describe('cardTransform function', () => {
  const sizes = handSizes(room);

  it('holds a resting card by its top right corner, at the band top', () => {
    expect.hasAssertions();
    const transform = cardTransform(
      { centre: 300, scale: 1, reach: 0 },
      sizes,
      'up',
    );

    const x = Number(/translate\((?<x>[-\d.]+)px/u.exec(transform)?.groups?.x);

    // Its right edge at 300 + face / 2, its box `face` to the left of it.
    expect(x).toBeCloseTo(300 - sizes.face / 2, 5);
    expect(transform).toContain(', 0px) rotate(-9deg) scale(1)');
  }, 1000);

  it('raises a grown near card until all of it shows, standing straight', () => {
    expect.hasAssertions();
    const transform = cardTransform(
      { centre: 300, scale: sizes.magnify, reach: 1 },
      sizes,
      'up',
    );
    const rise = sizes.peek - sizes.height * sizes.magnify;

    expect(transform).toContain(`, ${rise}px)`);
    expect(transform).toContain('rotate(0deg)');
  }, 1000);

  it('keeps a far card hanging from the table edge as it grows', () => {
    expect.hasAssertions();
    const transform = cardTransform(
      { centre: 300, scale: sizes.magnify, reach: 1 },
      sizes,
      'down',
    );

    expect(transform).toContain(', 0px)');
  }, 1000);
});

describe('farHandCut function', () => {
  const sizes = handSizes(room);

  it('cuts at the board edge at rest', () => {
    expect.hasAssertions();

    expect(farHandCut(sizes, 70, false)).toBe(70);
  }, 1000);

  it('drops below a grown card in use, wherever the pointer is', () => {
    expect.hasAssertions();

    expect(farHandCut(sizes, 70, true)).toBeGreaterThan(
      sizes.height * sizes.magnify,
    );
  }, 1000);
});

// A resting card at a reach.
function card(reach: number): DockCard {
  return { centre: 0, scale: 1, reach };
}

describe('nearestCard function', () => {
  it('is the most reached card, or none at rest', () => {
    expect.hasAssertions();
    expect(nearestCard([card(0.2), card(0.9), card(0.4)])).toBe(1);
    expect(nearestCard([card(0), card(0)])).toBeUndefined();
  }, 1000);
});

describe('handReach function', () => {
  it('spans the grown cards from edge to edge', () => {
    expect.hasAssertions();
    const sizes = handSizes(room);
    const reach = handReach(
      [
        { centre: 100, scale: 1, reach: 0 },
        { centre: 300, scale: 2, reach: 1 },
      ],
      sizes,
    );

    expect(reach.left).toBeCloseTo(100 - sizes.face / 2, 5);
    expect(reach.width).toBeCloseTo(300 + sizes.face - reach.left, 5);
  }, 1000);
});
