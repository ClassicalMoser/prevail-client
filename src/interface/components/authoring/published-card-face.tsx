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
  kind: PublishedCardKind;
  id: string;
  version: string;
  name: string;
  size?: PublishedCardFaceSize;
  /**
   * `chrome` — bordered tile (catalog).
   * `bare` — art only; the SVG already carries its own edge (play hand).
   */
  frame?: 'chrome' | 'bare';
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
          : 'overflow-hidden rounded-md border bg-paper shadow-sm',
        sizeClass[props.size],
        props.class,
      )}
    >
      <img
        src={cardSvgUrl(props.kind, props.id, props.version)}
        alt={props.name}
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
