import { cx } from '@interface/lib';
import { Show } from 'solid-js';
import type { JSX } from 'solid-js';

/**
 * A card shown by its back: a seat-hidden card, or the skip tile in a hand.
 * The back is the same madder-dyed leather as a pile of card backs, lettered
 * light. Its stamp and caption are given by the caller; nothing is named
 * here, and with no label there is no caption.
 */
export const FaceDownCardThumb = (props: {
  /**
   * The card's name for assistive tech and the caption, when it is known; a
   * hidden card has none.
   */
  label?: string;
  /** A second caption line, such as who holds the card. */
  meta?: string;
  /** The word on the back. */
  stamp: string;
  /** `inPlay` matches a revealed command beside the board. */
  size?: 'compact' | 'inPlay';
  /** Keep the name for assistive tech without printing it under the face. */
  hideCaption?: boolean;
}): JSX.Element => {
  // The back and its caption are one tile. The back is a picture, so it is
  // hidden from assistive tech and the caption carries the name.
  const body = (
    <>
      <div
        class={cx(
          'raised ground-dark texture-leather-30 flex items-center justify-center bg-card-back',
          props.size === 'inPlay'
            ? 'h-full w-full rounded-sm'
            : 'aspect-5/7 w-16 rounded-md sm:w-18',
        )}
        aria-hidden="true"
      >
        {/* Light letters on the dark madder back (`ground-dark`). */}
        <span
          class={
            props.size === 'inPlay'
              ? 'heading text-sm tracking-widest text-foreground'
              : 'text-foreground text-[0.6rem] tracking-wide uppercase'
          }
        >
          {props.stamp}
        </span>
      </div>
      <Show when={props.label}>
        {(label) => (
          <p
            class={cx(
              'truncate font-body font-medium leading-tight',
              // Hidden from the eye but kept for assistive tech: the name is
              // still how this card is told from another.
              props.hideCaption === true && 'sr-only',
              props.size === 'inPlay'
                ? 'max-w-40 text-[0.7rem] text-ink'
                : 'max-w-16 text-[0.65rem] sm:max-w-18',
            )}
            title={label()}
          >
            {label()}
          </p>
        )}
      </Show>
      <Show when={props.meta}>
        {(meta) => (
          <p
            class={cx(
              'text-muted-foreground truncate text-[0.6rem] leading-tight',
              props.size === 'inPlay' ? 'max-w-40' : 'max-w-16 sm:max-w-18',
            )}
            title={meta()}
          >
            {meta()}
          </p>
        )}
      </Show>
    </>
  );

  return (
    <div
      class={
        props.size === 'inPlay'
          ? 'flex h-full w-full flex-col gap-1 overflow-visible'
          : 'flex w-fit max-w-full flex-col gap-1 overflow-visible'
      }
    >
      {body}
    </div>
  );
};
