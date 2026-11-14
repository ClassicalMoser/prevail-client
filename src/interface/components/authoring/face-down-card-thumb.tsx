import { cx } from '@interface/lib';
import { Show } from 'solid-js';
import type { JSX } from 'solid-js';

/** Placeholder for a seat-hidden / skip-style card tile. */
// TODO(wrong): the compact face is sunk with no texture or dye, a flat surface, where a card back is madder (MATERIALS.md); and "Hidden" and "Facedown" are names written here rather than given by application.
export const FaceDownCardThumb = (props: {
  label?: string;
  meta?: string;
  /** Face stamp (default Hidden). */
  stamp?: string;
  /** `inPlay` matches a revealed command beside the board. */
  size?: 'compact' | 'inPlay';
  /** Keep the name for assistive tech without printing it under the face. */
  hideCaption?: boolean;
}): JSX.Element => {
  const body = (
    <>
      <div
        class={cx(
          'sunk flex items-center justify-center',
          props.size === 'inPlay'
            ? 'h-full w-full rounded-sm'
            : 'aspect-5/7 w-16 rounded-md sm:w-18',
        )}
        aria-hidden="true"
      >
        <span
          class={
            props.size === 'inPlay'
              ? 'caps text-sm tracking-widest text-side-black'
              : 'text-muted-foreground text-[0.6rem] tracking-wide uppercase'
          }
        >
          {props.stamp ?? 'Hidden'}
        </span>
      </div>
      <p
        class={cx(
          'truncate font-medium leading-tight',
          props.hideCaption === true && 'sr-only',
          props.size === 'inPlay'
            ? 'max-w-40 text-[0.7rem] text-ink'
            : 'max-w-16 text-[0.65rem] sm:max-w-18',
        )}
        title={props.label ?? 'Facedown'}
      >
        {props.label ?? 'Facedown'}
      </p>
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
