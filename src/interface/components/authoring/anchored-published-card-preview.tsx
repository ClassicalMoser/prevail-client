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
  kind: PublishedCardKind;
  id: string;
  version: string;
  name: string;
  anchor: Accessor<DOMRect | undefined>;
  prefer?: CardPreviewPrefer;
}): JSX.Element {
  const [measured, setMeasured] = createSignal(ESTIMATED_CARD);
  let previewEl: HTMLDivElement | undefined;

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

  const placement = createMemo(() => {
    const rect = props.anchor();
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
            class="pointer-events-none fixed z-9999"
            style={{
              left: `${pos().left}px`,
              top: `${pos().top}px`,
            }}
            role="presentation"
          >
            <PublishedCardFace
              kind={props.kind}
              id={props.id}
              version={props.version}
              name={props.name}
              size="md"
              class="shadow-lg"
            />
          </div>
        </Portal>
      )}
    </Show>
  );
}
