/** Gap between the anchor and the enlarged card. */
const PREVIEW_GAP_PX = 6;
/** Minimum space between the enlarged card and the viewport edge. */
const PREVIEW_MARGIN_PX = 8;

/** The anchor's box in the viewport, in pixels, as the browser measures it. */
interface PreviewRect {
  /** Distance from the viewport's left edge. */
  left: number;
  /** Distance from the viewport's top edge. */
  top: number;
  /** The anchor's width. */
  width: number;
  /** The anchor's height. */
  height: number;
}

/** The enlarged card's size in pixels. */
interface PreviewSize {
  /** The card's width. */
  width: number;
  /** The card's height. */
  height: number;
}

/** The space the card may sit in, in pixels. */
interface PreviewViewport {
  /** The viewport's width. */
  width: number;
  /** The viewport's height. */
  height: number;
}

/** Where the enlarged card's top-left corner goes, in viewport pixels. */
interface CardPreviewPlacement {
  /** Distance from the viewport's left edge. */
  left: number;
  /** Distance from the viewport's top edge. */
  top: number;
}

/** Hold a number within a range; used to keep the card on screen. */
function clamp(value: number, min: number, max: number): number {
  if (value < min) {
    return min;
  }
  if (value > max) {
    return max;
  }
  return value;
}

/**
 * `vertical` stacks the face above or below the anchor.
 * `beside` puts it to the right of a list row, then the left, then stacks.
 * `over` centres it on the anchor, as if the card itself grew where it lies.
 */
type CardPreviewPrefer = 'vertical' | 'beside' | 'over';

/**
 * Put the card to the right of the anchor, else to its left, centred on the
 * anchor's height. Answers undefined when neither side has room, so the caller
 * falls back to stacking above or below.
 */
function placeBeside(
  anchor: PreviewRect,
  card: PreviewSize,
  viewport: PreviewViewport,
): CardPreviewPlacement | undefined {
  // Room on each side after the margin the card must keep from the edge.
  const spaceRight =
    viewport.width - (anchor.left + anchor.width) - PREVIEW_MARGIN_PX;
  const spaceLeft = anchor.left - PREVIEW_MARGIN_PX;

  // The card is centred on the row so the eye finds it beside its name, then
  // slid back inside the viewport if that would run off the top or bottom.
  const unclampedTop = anchor.top + anchor.height / 2 - card.height / 2;
  const maxTop = Math.max(
    PREVIEW_MARGIN_PX,
    viewport.height - PREVIEW_MARGIN_PX - card.height,
  );
  const top = clamp(unclampedTop, PREVIEW_MARGIN_PX, maxTop);

  // The right is preferred, as the list reads left to right.
  if (spaceRight >= card.width + PREVIEW_GAP_PX) {
    const placement: CardPreviewPlacement = {
      left: anchor.left + anchor.width + PREVIEW_GAP_PX,
      top,
    };
    return placement;
  }

  // Not enough room on the right: the left, if it holds the card.
  if (spaceLeft >= card.width + PREVIEW_GAP_PX) {
    const placement: CardPreviewPlacement = {
      left: anchor.left - PREVIEW_GAP_PX - card.width,
      top,
    };
    return placement;
  }

  // Neither side holds the card; the caller stacks it instead.
  return undefined;
}

/**
 * Pin an enlarged card next to its anchor without leaving the viewport.
 * Prefer above the anchor when that side has more room; then slide on both axes.
 * A list row asks for `beside` so the face sits next to the name.
 */
function placeCardPreview(
  anchor: PreviewRect,
  card: PreviewSize,
  viewport: PreviewViewport,
  prefer: CardPreviewPrefer = 'vertical',
): CardPreviewPlacement {
  // A list row asks for the side first, so the face sits next to the name.
  if (prefer === 'beside') {
    const beside = placeBeside(anchor, card, viewport);
    if (beside !== undefined) {
      return beside;
    }
  }

  // Over: the card grows from its own centre, so the top is centred too; the
  // left is centred below for every mode.
  const overTop = anchor.top + anchor.height / 2 - card.height / 2;

  // Stacked: above the anchor when it fits or has more room than below, so
  // the card does not cover what is under the pointer.
  const spaceAbove = anchor.top - PREVIEW_MARGIN_PX;
  const spaceBelow =
    viewport.height - (anchor.top + anchor.height) - PREVIEW_MARGIN_PX;
  const placeAbove =
    spaceAbove >= card.height + PREVIEW_GAP_PX || spaceAbove >= spaceBelow;
  const stackedTop = placeAbove
    ? anchor.top - PREVIEW_GAP_PX - card.height
    : anchor.top + anchor.height + PREVIEW_GAP_PX;
  const unclampedTop = prefer === 'over' ? overTop : stackedTop;

  // The card slides back inside the viewport rather than being cut off.
  const maxTop = Math.max(
    PREVIEW_MARGIN_PX,
    viewport.height - PREVIEW_MARGIN_PX - card.height,
  );
  const top = clamp(unclampedTop, PREVIEW_MARGIN_PX, maxTop);

  // Centred on the anchor, then kept on screen the same way.
  const unclampedLeft = anchor.left + anchor.width / 2 - card.width / 2;
  const maxLeft = Math.max(
    PREVIEW_MARGIN_PX,
    viewport.width - PREVIEW_MARGIN_PX - card.width,
  );
  const left = clamp(unclampedLeft, PREVIEW_MARGIN_PX, maxLeft);

  const placement: CardPreviewPlacement = { left, top };
  // The caller gets the corner to place the enlarged card at, fully visible.
  return placement;
}

export {
  type CardPreviewPlacement,
  type CardPreviewPrefer,
  type PreviewRect,
  type PreviewSize,
  placeCardPreview,
};
