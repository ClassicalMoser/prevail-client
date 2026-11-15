import { placeCardPreview } from '@interface/lib';
import type { CardPreviewPrefer, PublishedCardKind } from '@interface/lib';
import { createEffect, createMemo, createSignal, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Portal } from 'solid-js/web';
import { PublishedCardFace } from './published-card-face';

/** First-paint size of the md face (w-48 × 5/7) before the image is measured. */
const ESTIMATED_CARD = { width: 192, height: 270 };

/**
 * Fixed-position enlarged card face anchored to a DOMRect.
 * Portaled to `document.body` so overflow ancestors cannot clip it.
 * The box is slid back inside the viewport on both axes.
 */
export function AnchoredPublishedCardPreview(props: {
  /** Which kind of card, for its image path. */
  kind: PublishedCardKind;
  /** The card's id, for its image path. */
  id: string;
  /** The card's version, for its image path. */
  version: string;
  /**
   * The card's name; the preview is a picture and is hidden from assistive
   * tech, so the name is only the image's text.
   */
  name: string;
  /** The box of the thumb the preview opens beside; `undefined` hides it. */
  anchor: Accessor<DOMRect | undefined>;
  /** Which side of the anchor to try first. Default vertical. */
  prefer?: CardPreviewPrefer;
}): JSX.Element {
  // The enlarged face is placed before its real size is known, so the first
  // paint uses an estimate and the measured size replaces it.
  const [measured, setMeasured] = createSignal(ESTIMATED_CARD);
  let previewEl: HTMLDivElement | undefined;

  // An effect, not a memo: it reads the DOM node's measured size, which only
  // exists after the node is drawn. It re-measures when the anchor moves.
  createEffect(() => {
    props.anchor();
    const node = previewEl;
    if (node === undefined) {
      return;
    }
    const width = node.offsetWidth;
    const height = node.offsetHeight;
    if (width === 0 || height === 0) {
      return;
    }
    const current = measured();
    if (current.width === width && current.height === height) {
      return;
    }
    setMeasured({ width, height });
  });

  // Where the face goes, slid back inside the window so none of the card is cut
  // off.
  const placement = createMemo(() => {
    const rect = props.anchor();

    // No anchor, so the preview is closed.
    if (!rect) {
      return;
    }
    const next = placeCardPreview(
      {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      },
      measured(),
      { width: window.innerWidth, height: window.innerHeight },
      props.prefer ?? 'vertical',
    );
    return next;
  });

  return (
    <Show when={placement()}>
      {(pos) => (
        <Portal>
          <div
            ref={(element) => {
              previewEl = element;
            }}
            // The preview is an enlargement of a card the thumb already names,
            // so it is hidden from assistive tech, and it ignores the pointer
            // so it never steals the hover that opened it.
            class="pointer-events-none fixed z-9999"
            style={{
              left: `${pos().left}px`,
              top: `${pos().top}px`,
            }}
            aria-hidden="true"
          >
            <PublishedCardFace
              kind={props.kind}
              id={props.id}
              version={props.version}
              name={props.name}
              size="md"
              // `lifted`: it floats over the page, so it casts the deeper
              // shadow (MATERIALS, Light and edges).
              class="lifted"
            />
          </div>
        </Portal>
      )}
    </Show>
  );
}
