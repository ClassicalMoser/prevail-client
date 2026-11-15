import { cardSvgUrl, cx } from '@interface/lib';
import type { PublishedCardKind } from '@interface/lib';
import { mergeProps } from 'solid-js';
import type { JSX } from 'solid-js';

const sizeClass = {
  /** Dense roster / catalog scan */
  xs: 'w-16 sm:w-18',
  /** Seat hand / setup strip (must match the dock `--face` width) */
  hand: 'w-36',
  /** Slightly larger catalog tiles */
  sm: 'w-20 sm:w-24',
  /** Fills the in-play slab. The slab owns the 5:7 box. */
  inPlay: 'h-full w-full min-h-0',
  /** Hover / focus enlarge */
  md: 'w-40 sm:w-48',
  /** Pinned face in the card browser and army lists */
  full: 'w-72 max-w-full',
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

  return (
    <div
      class={cx(
        props.frame === 'bare'
          ? 'bg-transparent'
          : 'raised overflow-hidden rounded-md bg-paper',
        sizeClass[props.size],
        props.class,
      )}
    >
      {/* TODO(wrong): the alt is the card's name, but the card's rules text lives only in the SVG, so assistive tech never gets it (WCAG 1.1.1). Settle by the card's text equivalent from application (the row marks, as `ArmyCardFace` uses) beside or in place of the name. */}
      <img
        src={cardSvgUrl(props.kind, props.id, props.version)}
        alt={props.name}
        // Faces are many in a list, and most are off screen, so they load as
        // they come into view.
        loading="lazy"
        class={
          props.size === 'inPlay'
            ? 'h-full w-full object-contain'
            : 'aspect-5/7 w-full object-contain'
        }
      />
    </div>
  );
};

export { type PublishedCardFaceSize, PublishedCardFace };
