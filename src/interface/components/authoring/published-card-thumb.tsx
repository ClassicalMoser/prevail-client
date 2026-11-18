import type { PublishedCardKind } from '@interface/lib';
import { createSignal, onCleanup, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { AnchoredPublishedCardPreview } from './anchored-published-card-preview';
import { PublishedCardFace } from './published-card-face';
import type { PublishedCardFaceSize } from './published-card-face';

/**
 * Compact card tile with a larger preview on hover / keyboard focus.
 *
 * Enlarge is portaled so overflow parents (play rail, hand strip) cannot clip it.
 */
export const PublishedCardThumb = (props: {
  /** Which kind of card, for its image path. */
  kind: PublishedCardKind;
  /** The card's id, for its image path. */
  id: string;
  /** The card's version, for its image path. */
  version: string;
  /** The card's name; the face's text and the caption. */
  name: string;
  /** A second caption line, such as a cost. */
  meta?: string;
  /** The card's text in words, for a reader who cannot see the face. */
  description?: string;
  /** The face's size. Default `xs`. */
  size?: PublishedCardFaceSize;
  /** Where the name caption sits relative to the face (default below). */
  captionPlacement?: 'above' | 'below';
  /** Hide name/meta caption (face art already carries the title). */
  hideCaption?: boolean;
  /** Skip portaled enlarge — use when the parent lifts the face itself (hand peek). */
  disableHoverPreview?: boolean;
  /** Face frame; use `bare` in the play hand so SVG edges aren’t doubled. */
  frame?: 'chrome' | 'bare';
  /** Anything laid under the face, such as a selection mark or a control. */
  children?: JSX.Element;
}): JSX.Element => {
  // The thumb's box while the pointer or focus is on it; the enlarged preview
  // is placed against it. `undefined` means closed.
  const [anchor, setAnchor] = createSignal<DOMRect | undefined>();
  let dismissScroll: (() => void) | undefined = undefined;

  const clearPreview = (): void => {
    setAnchor(undefined);
    dismissScroll?.();
    dismissScroll = undefined;
  };

  // The preview is an extra view and not the only one, so it opens on hover and
  // on focus. A scroll or resize closes it, since its place was measured
  // against a layout that has moved.
  const showPreview = (el: Element): void => {
    if (props.disableHoverPreview === true) {
      return;
    }
    clearPreview();
    setAnchor(el.getBoundingClientRect());
    const dismiss = (): void => {
      clearPreview();
    };
    window.addEventListener('scroll', dismiss, true);
    window.addEventListener('resize', dismiss);
    dismissScroll = (): void => {
      window.removeEventListener('scroll', dismiss, true);
      window.removeEventListener('resize', dismiss);
    };
  };

  // Without this the page's scroll and resize listeners would outlive the thumb
  // that added them.
  onCleanup(clearPreview);

  // TODO(wrong): the name is announced twice, as the face's alt and again as this caption; and a selection ring drawn around a thumb by its host is a stroke that carries state with no text of its own (known; UI.md: state not by hue alone). Settle by marking the face `alt=""` when the caption is shown, and by state text from application.
  const Caption = (): JSX.Element => (
    <>
      <p
        class="max-w-16 truncate font-body text-[0.65rem] leading-tight sm:max-w-18"
        title={props.name}
      >
        {props.name}
      </p>
      <Show when={props.meta}>
        {(meta) => (
          <p
            class="text-muted-foreground max-w-16 truncate text-[0.6rem] leading-tight sm:max-w-18"
            title={meta()}
          >
            {meta()}
          </p>
        )}
      </Show>
    </>
  );

  const ThumbBody = (): JSX.Element => (
    <>
      <Show when={!props.hideCaption && props.captionPlacement === 'above'}>
        <Caption />
      </Show>
      <PublishedCardFace
        kind={props.kind}
        id={props.id}
        version={props.version}
        name={props.name}
        description={props.description}
        size={props.size ?? 'xs'}
        frame={props.frame}
      />
      <Show when={!props.hideCaption && props.captionPlacement !== 'above'}>
        <Caption />
      </Show>
      {props.children}
    </>
  );

  return (
    <>
      {/* `onFocusIn` and `onFocusOut` are on the wrapper, so a focusable */}
      {/* control inside it (a button in `children`) opens the preview for */}
      {/* keyboard users as hover does for the pointer. */}
      <div
        class={`group/thumb relative flex max-w-full flex-col gap-1 overflow-visible ${props.size === 'inPlay' ? 'h-full w-full' : 'w-fit'}`}
        onMouseEnter={(event) => {
          showPreview(event.currentTarget);
        }}
        onMouseLeave={clearPreview}
        onFocusIn={(event) => {
          showPreview(event.currentTarget);
        }}
        onFocusOut={clearPreview}
      >
        <ThumbBody />
      </div>
      <AnchoredPublishedCardPreview
        kind={props.kind}
        id={props.id}
        version={props.version}
        name={props.name}
        anchor={anchor}
      />
    </>
  );
};
