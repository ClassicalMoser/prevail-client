import type { DockCard } from './dockLayout';

/** How much of each card the next one covers at rest. */
const overlap = 0.4;
/** The narrowest a card at rest may be, in CSS pixels. */
const narrowestFace = 28;
/** The widest a card at rest may be, in board squares. */
const widestFace = 2.32;
/** A grown card is at least this wide, in CSS pixels, so its name reads. */
const readableFace = 176;
/** Or this many board squares, where a square is large. */
const readableSquares = 3.2;
/** How far from the pointer cards still grow, in resting card widths. */
const reachFaces = 2.2;
/**
 * How far a card at rest leans anticlockwise, in degrees. Each card shows 0.6
 * of its width past the next, and the name band runs about 0.09 of a card's
 * width down from its top edge: a lean whose tangent is 0.09 / 0.6 lifts the
 * whole band clear of the next card, whatever the hand's size.
 */
const restingLean = 9;
/** A grown card stands no taller than this share of the window. */
const tallestShare = 0.55;
/** Room below the far hand's grown cards for their glow, in CSS pixels. */
const glowRoom = 16;

/** The room a hand has: its row, its band and the table around it. */
interface HandRoom {
  /** How many cards are in the hand. */
  count: number;
  /** The row's width, in CSS pixels. */
  width: number;
  /** The band's height, from the board's edge to the table's, in pixels. */
  band: number;
  /** One board square, in pixels; 0 before the board is known. */
  square: number;
  /** The window's height, which caps how tall a grown card stands. */
  windowHeight: number;
}

/** How large a hand's cards are, at rest and grown. */
interface HandSizes {
  /** A card's width at rest, in pixels. */
  face: number;
  /** A card's height at rest, in pixels: five wide by seven tall. */
  height: number;
  /** How much of a card at rest shows in the band, in pixels. */
  peek: number;
  /** How large the card under the pointer grows, as a scale. */
  magnify: number;
  /** How far from the pointer cards still grow, in resting pixels. */
  radius: number;
}

/**
 * How large a hand's cards are. At rest a card is the row's width shared out,
 * no wider than its band shows well (the top seven-twelfths of a card) or than
 * the board's squares allow. A grown card is wide enough to read, however
 * small the hand at rest, but no taller than a share of the window. Read by
 * `PlayHandDock`.
 */
function handSizes(room: HandRoom): HandSizes {
  const count = Math.max(1, room.count);
  const shared = (room.width - 24) / (overlap + (1 - overlap) * count);
  const widest = room.square > 0 ? room.square * widestFace : 144;
  const fits = room.band > 0 ? (room.band * 12) / 7 : widest;
  const face = Math.min(widest, fits, Math.max(narrowestFace, shared));
  const height = (face * 7) / 5;
  const peek = Math.min(room.band > 0 ? room.band : (face * 7) / 12, height);
  const readable = Math.max(readableFace, room.square * readableSquares);
  const tallest = (room.windowHeight * tallestShare * 5) / 7;
  const magnify = Math.max(1.35, Math.min(readable, tallest) / face);

  // The sizes, and how far the pointer's reach runs.
  return { face, height, peek, magnify, radius: face * reachFaces };
}

/** How much of a card shows past the board's edge at a reach. */
function shownOf(sizes: HandSizes, reach: number): number {
  // The band at rest, all of the grown card under the pointer.
  return sizes.peek + reach * (sizes.height * sizes.magnify - sizes.peek);
}

/**
 * A card's transform in its hand. Both hands hold a card by its top right
 * corner: it leans anticlockwise about that corner and grows from it, so no
 * part of its top edge rises past the corner, at rest or grown. The near hand
 * (`up`) rises over the board until a grown card shows whole; the far hand
 * (`down`) hangs level from the table's edge. Set with `transform-origin: top
 * right` on a card `face` wide at the row's top left.
 */
function cardTransform(
  card: DockCard,
  sizes: HandSizes,
  open: 'up' | 'down',
): string {
  const right = card.centre + (sizes.face * card.scale) / 2;
  const x = right - sizes.face;
  const y = open === 'up' ? sizes.peek - shownOf(sizes, card.reach) : 0;
  const lean = -restingLean * (1 - card.reach);

  // Placed, leant and grown about the corner.
  return `translate(${x}px, ${y}px) rotate(${lean}deg) scale(${card.scale})`;
}

/**
 * Where the far hand is cut, as one straight line across its row, in pixels
 * from the row's top. At rest it is the band's foot, the board's edge; while
 * the hand is in use it drops to the foot of a grown card, and stays there as
 * the pointer moves, so the cut moves only as the hand comes into use or out
 * of it, at the pace the cards themselves grow.
 */
function farHandCut(sizes: HandSizes, band: number, inUse: boolean): number {
  const grown = sizes.height * sizes.magnify + glowRoom;

  // The board's edge at rest; a grown card's foot, or the edge, in use.
  return inUse ? Math.max(band, grown) : band;
}

/** The card nearest the pointer: the one brought to the front. */
function nearestCard(cards: readonly DockCard[]): number | undefined {
  let nearest: number | undefined;
  let best = 0;
  cards.forEach((card, index) => {
    if (card.reach > best) {
      best = card.reach;
      nearest = index;
    }
  });

  // None while the pointer is away.
  return nearest;
}

/** Where the hand's grown cards reach, across its row. */
interface HandReach {
  /** The leftmost grown card's left edge, in pixels from the row's left. */
  left: number;
  /** From there to the rightmost card's right edge. */
  width: number;
  /** As tall as a card grows. */
  height: number;
}

/**
 * The space the grown cards take: from the leftmost card's edge to the
 * rightmost's, and as tall as a card grows. While the hand is in use the
 * pointer anywhere in it is still on the hand.
 */
function handReach(cards: readonly DockCard[], sizes: HandSizes): HandReach {
  const lefts = cards.map(
    (card) => card.centre - (sizes.face * card.scale) / 2,
  );
  const rights = cards.map(
    (card) => card.centre + (sizes.face * card.scale) / 2,
  );
  const left = Math.min(...lefts);

  // The box the grown cards fill.
  return {
    left,
    width: Math.max(...rights) - left,
    height: sizes.height * sizes.magnify,
  };
}

export {
  cardTransform,
  farHandCut,
  handReach,
  type HandReach,
  type HandRoom,
  handSizes,
  type HandSizes,
  nearestCard,
  overlap as handOverlap,
};
