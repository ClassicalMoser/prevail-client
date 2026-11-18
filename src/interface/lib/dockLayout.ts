/** A hand of cards laid along a belt, and where the player is looking. */
interface DockSpace {
  /** How many cards are in the row. */
  count: number;
  /** A card's width at rest, in CSS pixels. */
  face: number;
  /** How much of each card the next one covers at rest, from 0 to 1. */
  overlap: number;
  /** How large the card under the pointer grows, as a scale; 1 is no growth. */
  magnify: number;
  /** How far from the pointer cards still grow, in resting pixels. */
  radius: number;
  /** The row's width, in CSS pixels; the resting row is centred in it. */
  width: number;
  /**
   * Where the pointer or focus is, in pixels from the row's left edge; the
   * hand lies at rest without it.
   */
  focus: number | undefined;
}

/** Where one card goes and how large it is. */
interface DockCard {
  /** Its left edge, in pixels from the row's left edge. */
  left: number;
  /** Its scale; 1 at rest. */
  scale: number;
  /** How near the pointer it is, from 0 (out of reach) to 1 (under it). */
  reach: number;
}

// How much a card grows at `distance` from the focus: all of it under the
// focus, easing to none at `radius`, as the Mac Dock does.
function bump(distance: number, radius: number): number {
  const t = Math.abs(distance) / radius;
  if (t >= 1) {
    return 0;
  }

  // A raised cosine: smooth at the peak and where it meets the rest.
  return 0.5 + 0.5 * Math.cos(Math.PI * t);
}

// Where a resting point lands in the grown row: between two card centres it
// keeps its share of the way; past either end it moves with the end card.
function mapAlong(
  point: number,
  from: readonly number[],
  to: readonly number[],
): number {
  const first = from[0];
  const last = from.at(-1);
  if (first === undefined || last === undefined) {
    return point;
  }
  if (point <= first) {
    return (to[0] ?? first) + (point - first);
  }
  if (point >= last) {
    return (to.at(-1) ?? last) + (point - last);
  }
  const index = from.findIndex((centre) => centre > point) - 1;
  const a = from[index] ?? first;
  const b = from[index + 1] ?? last;
  const share = (point - a) / (b - a);
  const start = to[index] ?? a;
  const end = to[index + 1] ?? b;

  // The same share of the way between the two grown centres.
  return start + share * (end - start);
}

/**
 * Where each card of a hand goes as the pointer moves along it. Cards near
 * the focus grow and push their neighbours apart, and the cards beside it
 * part from it altogether, so the one under it shows whole and comes to the
 * front without passing through a neighbour; the point under the focus stays put, so the row does not slide away
 * from the pointer. Distances are taken in the resting row, so a growing card
 * does not move the focus it grows from. Read by `PlayHandDock`.
 */
function dockLayout(space: DockSpace): DockCard[] {
  const { count, face, overlap, magnify, radius, width, focus } = space;
  const restStride = face * (1 - overlap);
  const restWidth = count === 0 ? 0 : face + restStride * (count - 1);
  const restLeft = (width - restWidth) / 2;
  const restCentres = Array.from(
    { length: count },
    (_, index) => restLeft + face / 2 + index * restStride,
  );
  const reaches = restCentres.map((centre) =>
    focus === undefined ? 0 : bump(focus - centre, radius),
  );
  const scales = reaches.map((reach) => 1 + (magnify - 1) * reach);

  // How much of one card the next covers, by where the two meet. Within a
  // card's step of the focus the two part entirely, so a card that comes to
  // the front, or goes back, does it beside its neighbours and never through
  // them: the order only changes between cards near the focus. Further off
  // they close to the resting overlap over half a step.
  const pairOverlap = (index: number): number => {
    if (focus === undefined) {
      return overlap;
    }
    const meeting =
      ((restCentres[index - 1] ?? 0) + (restCentres[index] ?? 0)) / 2;
    const away = Math.abs(focus - meeting);
    const closing = Math.min(
      1,
      Math.max(0, (away - restStride) / (restStride / 2)),
    );

    // None near the focus, the resting overlap far from it.
    return overlap * closing;
  };

  // Lay the grown cards out from zero: each step is the two cards' mean
  // width, less what one covers of the other.
  const lefts: number[] = [];
  let left = 0;
  scales.forEach((scale, index) => {
    if (index > 0) {
      const before = scales[index - 1] ?? 1;
      left += face * (1 - pairOverlap(index)) * ((before + scale) / 2);
    }
    lefts.push(left + (face - face * scale) / 2);
  });
  const centres = lefts.map(
    (cardLeft, index) => cardLeft + (face * (scales[index] ?? 1)) / 2,
  );

  // Slide the grown row so the focus sits over the same place it did at rest.
  const anchor = focus ?? restCentres[0] ?? 0;
  const shift =
    focus === undefined
      ? restLeft - (lefts[0] ?? 0) - (face - face * (scales[0] ?? 1)) / 2
      : anchor - mapAlong(anchor, restCentres, centres);

  // Every card, placed.
  return lefts.map((cardLeft, index) => ({
    left: cardLeft + shift,
    scale: scales[index] ?? 1,
    reach: reaches[index] ?? 0,
  }));
}

export { type DockCard, type DockSpace, dockLayout };
