/** Gap between the anchor and the enlarged card. */
const PREVIEW_GAP_PX = 6;
/** Minimum space between the enlarged card and the viewport edge. */
const PREVIEW_MARGIN_PX = 8;

interface PreviewRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface PreviewSize {
  width: number;
  height: number;
}

interface PreviewViewport {
  width: number;
  height: number;
}

interface CardPreviewPlacement {
  left: number;
  top: number;
}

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
 */
type CardPreviewPrefer = 'vertical' | 'beside';

function placeBeside(
  anchor: PreviewRect,
  card: PreviewSize,
  viewport: PreviewViewport,
): CardPreviewPlacement | undefined {
  const spaceRight =
    viewport.width - (anchor.left + anchor.width) - PREVIEW_MARGIN_PX;
  const spaceLeft = anchor.left - PREVIEW_MARGIN_PX;
  const unclampedTop = anchor.top + anchor.height / 2 - card.height / 2;
  const maxTop = Math.max(
    PREVIEW_MARGIN_PX,
    viewport.height - PREVIEW_MARGIN_PX - card.height,
  );
  const top = clamp(unclampedTop, PREVIEW_MARGIN_PX, maxTop);

  if (spaceRight >= card.width + PREVIEW_GAP_PX) {
    const placement: CardPreviewPlacement = {
      left: anchor.left + anchor.width + PREVIEW_GAP_PX,
      top,
    };
    return placement;
  }
  if (spaceLeft >= card.width + PREVIEW_GAP_PX) {
    const placement: CardPreviewPlacement = {
      left: anchor.left - PREVIEW_GAP_PX - card.width,
      top,
    };
    return placement;
  }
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
  if (prefer === 'beside') {
    const beside = placeBeside(anchor, card, viewport);
    if (beside !== undefined) {
      return beside;
    }
  }

  const spaceAbove = anchor.top - PREVIEW_MARGIN_PX;
  const spaceBelow =
    viewport.height - (anchor.top + anchor.height) - PREVIEW_MARGIN_PX;
  const placeAbove =
    spaceAbove >= card.height + PREVIEW_GAP_PX || spaceAbove >= spaceBelow;
  const unclampedTop = placeAbove
    ? anchor.top - PREVIEW_GAP_PX - card.height
    : anchor.top + anchor.height + PREVIEW_GAP_PX;
  const maxTop = Math.max(
    PREVIEW_MARGIN_PX,
    viewport.height - PREVIEW_MARGIN_PX - card.height,
  );
  const top = clamp(unclampedTop, PREVIEW_MARGIN_PX, maxTop);

  const unclampedLeft = anchor.left + anchor.width / 2 - card.width / 2;
  const maxLeft = Math.max(
    PREVIEW_MARGIN_PX,
    viewport.width - PREVIEW_MARGIN_PX - card.width,
  );
  const left = clamp(unclampedLeft, PREVIEW_MARGIN_PX, maxLeft);

  const placement: CardPreviewPlacement = { left, top };
  return placement;
}

export {
  type CardPreviewPrefer,
  type PreviewRect,
  type PreviewSize,
  placeCardPreview,
};
