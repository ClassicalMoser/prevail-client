/** A hand of cards at rest along a belt. */
interface DockRow {
  /** How many cards are in the row. */
  count: number;
  /** A card's width at rest, in CSS pixels. */
  face: number;
  /** How much of each card the next one covers at rest, from 0 to 1. */
  overlap: number;
  /** The row's width, in CSS pixels; the resting row is centred in it. */
  width: number;
}

/** A hand of cards along a belt, and where the player is looking. */
interface DockSpace extends DockRow {
  /** How large the card under the pointer grows, as a scale; 1 is no growth. */
  magnify: number;
  /** How far from the pointer cards still grow, in resting pixels. */
  radius: number;
  /**
   * Where the pointer or focus is, in pixels from the row's left edge; the
   * hand lies at rest without it.
   */
  focus: number | undefined;
}

/** Where one card goes and how large it is. */
interface DockCard {
  /** Its centre, in pixels from the row's left edge. */
  centre: number;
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
 * The centre of each card of a hand at rest: the row of overlapping cards
 * centred in the belt. Read by `dockLayout` and by `PlayHandDock`, which
 * takes focus on a card to be at its resting centre.
 */
function restingCentres(row: DockRow): number[] {
  const { count, face, overlap, width } = row;
  const stride = face * (1 - overlap);
  const restWidth = count === 0 ? 0 : face + stride * (count - 1);
  const first = (width - restWidth) / 2 + face / 2;

  // One centre a stride from the last.
  return Array.from({ length: count }, (_, index) => first + index * stride);
}

/**
 * Where each card of a hand goes as the pointer moves along it. Cards near
 * the focus grow and push their neighbours apart, and the cards beside it
 * part from it altogether, so the one under it shows whole and comes to the
 * front without passing through a neighbour. The point under the focus stays
 * put, so the row does not slide away from the pointer. Distances are taken
 * in the resting row, so a growing card does not move the focus it grows
 * from. Read by `PlayHandDock`.
 */
function dockLayout(space: DockSpace): DockCard[] {
  const { face, overlap, magnify, radius, focus } = space;
  const rest = restingCentres(space);
  if (focus === undefined) {
    // At rest every card is its own size, where it rests.
    return rest.map((centre) => ({ centre, scale: 1, reach: 0 }));
  }
  const stride = face * (1 - overlap);
  const reaches = rest.map((centre) => bump(focus - centre, radius));
  const scales = reaches.map((reach) => 1 + (magnify - 1) * reach);

  // How much of one card the next covers, by where the two meet. Within a
  // card's step of the focus the two part entirely, so a card that comes to
  // the front, or goes back, does it beside its neighbours and never through
  // them: the order only changes between cards near the focus. Further off
  // they close to the resting overlap over half a step.
  const pairOverlap = (index: number): number => {
    const meeting = ((rest[index - 1] ?? 0) + (rest[index] ?? 0)) / 2;
    const away = Math.abs(focus - meeting);
    const closing = Math.min(1, Math.max(0, (away - stride) / (stride / 2)));

    // None near the focus, the resting overlap far from it.
    return overlap * closing;
  };

  // The grown centres from zero: each step is the two cards' mean width,
  // less what one covers of the other.
  const grown: number[] = [];
  scales.forEach((scale, index) => {
    const previous = grown.at(-1);
    if (previous === undefined) {
      grown.push(0);
      return;
    }
    const before = scales[index - 1] ?? 1;
    grown.push(
      previous + face * ((before + scale) / 2) * (1 - pairOverlap(index)),
    );
  });

  // Slide the grown row so the focus sits over the same place it did at rest.
  const shift = focus - mapAlong(focus, rest, grown);

  // Every card, placed.
  return grown.map((centre, index) => ({
    centre: centre + shift,
    scale: scales[index] ?? 1,
    reach: reaches[index] ?? 0,
  }));
}

export {
  type DockCard,
  type DockRow,
  type DockSpace,
  dockLayout,
  restingCentres,
};
