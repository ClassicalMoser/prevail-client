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
 * Where a card held up (hold Alt) goes: centred on what it lies on, as if it
 * grew in place, then slid back inside the viewport on both axes so none of
 * it is cut off. Read by `CardInspectLayer`.
 */
function placeCardPreview(
  anchor: PreviewRect,
  card: PreviewSize,
  viewport: PreviewViewport,
): CardPreviewPlacement {
  const maxTop = Math.max(
    PREVIEW_MARGIN_PX,
    viewport.height - PREVIEW_MARGIN_PX - card.height,
  );
  const top = clamp(
    anchor.top + anchor.height / 2 - card.height / 2,
    PREVIEW_MARGIN_PX,
    maxTop,
  );
  const maxLeft = Math.max(
    PREVIEW_MARGIN_PX,
    viewport.width - PREVIEW_MARGIN_PX - card.width,
  );
  const left = clamp(
    anchor.left + anchor.width / 2 - card.width / 2,
    PREVIEW_MARGIN_PX,
    maxLeft,
  );

  // The caller gets the corner to place the enlarged card at, fully visible.
  return { left, top };
}

export {
  type CardPreviewPlacement,
  type PreviewRect,
  type PreviewSize,
  placeCardPreview,
};
