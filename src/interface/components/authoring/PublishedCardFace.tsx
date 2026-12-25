import { cardSvgUrl, cx, inspectAttributes } from '@interface/lib';
import type { PublishedCardKind } from '@interface/lib';
import { createUniqueId, mergeProps, Show } from 'solid-js';
import type { JSX } from 'solid-js';

const sizeClass = {
  /** Dense roster / catalog scan */
  xs: 'w-16 sm:w-18',
  /** Seat hand / setup strip: the dock's `--face` width, 9rem outside it */
  hand: 'w-[var(--face,9rem)]',
  /** Slightly larger catalog tiles */
  sm: 'w-20 sm:w-24',
  /** Fills the in-play slab. The slab owns the 5:7 box. */
  inPlay: 'h-full w-full min-h-0',
  /** Medium: the card editor's published face */
  md: 'w-40 sm:w-48',
  /**
   * A pinned card in its drawer: as large as the drawer's figure allows, read
   * from the size container around it (`CardDrawer`)
   */
  full: 'w-[min(18rem,100cqw,calc(100cqh*5/7))]',
  /** Held up by the inspect layer: as large as the window allows */
  inspect: 'w-[min(28rem,90vw,calc(85dvh*5/7))]',
  /** Two held up side by side, an engaged space's units */
  inspectPair: 'w-[min(24rem,45vw,calc(85dvh*5/7))]',
} as const;

type PublishedCardFaceSize = keyof typeof sizeClass;

/** Published card face from the CDN (same asset path as the public gallery). */
const PublishedCardFace = (rawProps: {
  /** Which kind of card, for its image path. */
  kind: PublishedCardKind;
  /** The card's id, for its image path. */
  id: string;
  /** The card's version, for its image path. */
  version: string;
  /** The card's name; the image's text. */
  name: string;
  /**
   * The card's text in words, said after its name to a reader who cannot see
   * the image; from application (`describeCommandCard`, `unitCardDescription`).
   */
  description?: string;
  /** How big the face is drawn; see `sizeClass`. Default `sm`. */
  size?: PublishedCardFaceSize;
  /**
   * `chrome` — raised tile (catalog).
   * `bare` — art only; the SVG already carries its own edge (play hand).
   */
  frame?: 'chrome' | 'bare';
  /** Extra classes from the host. */
  class?: string;
}): JSX.Element => {
  const props = mergeProps(
    { size: 'sm' as const, frame: 'chrome' as const },
    rawProps,
  );
  // The description's element, which the image names as its description.
  const descriptionId = createUniqueId();

  return (
    <div
      // Any face can be held up by the inspect layer (hold Alt).
      {...inspectAttributes(props)}
      class={cx(
        props.frame === 'bare'
          ? 'bg-transparent'
          : 'raised overflow-hidden rounded-md bg-paper',
        sizeClass[props.size],
        props.class,
      )}
    >
      {/* The card's rules text lives in the image, so the name is its alt and */}
      {/* the text in words its description (WCAG 1.1.1). */}
      <img
        src={cardSvgUrl(props.kind, props.id, props.version)}
        alt={props.name}
        aria-describedby={
          props.description === undefined ? undefined : descriptionId
        }
        // Faces are many in a list, and most are off screen, so they load as
        // they come into view.
        loading="lazy"
        class={
          props.size === 'inPlay'
            ? 'h-full w-full object-contain'
            : 'aspect-5/7 w-full object-contain'
        }
      />
      <Show when={props.description}>
        {(text) => (
          <span id={descriptionId} class="sr-only">
            {text()}
          </span>
        )}
      </Show>
    </div>
  );
};

export { type PublishedCardFaceSize, PublishedCardFace };
