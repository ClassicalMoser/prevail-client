import { cx } from '@interface/lib';
import { Show } from 'solid-js';
import type { JSX } from 'solid-js';

/** Placeholder for a seat-hidden / skip-style card tile. */
export const FaceDownCardThumb = (props: {
  label?: string;
  meta?: string;
  /** Face stamp (default Hidden). */
  stamp?: string;
  selected?: boolean;
  disabled?: boolean;
  /** `inPlay` matches a revealed command beside the board. */
  size?: 'compact' | 'inPlay';
  /** Keep the name for assistive tech without printing it under the face. */
  hideCaption?: boolean;
  onActivate?: () => void;
}): JSX.Element => {
  const body = (
    <>
      <div
        class={cx(
          'flex items-center justify-center border border-dashed',
          props.size === 'inPlay'
            ? 'h-full w-full rounded-sm border-bronze/50 bg-paper/70'
            : 'aspect-5/7 w-16 rounded-md border-muted-foreground/50 bg-muted/80 sm:w-18',
        )}
        aria-hidden="true"
      >
        <span
          class={
            props.size === 'inPlay'
              ? 'font-display text-sm tracking-widest text-side-black uppercase'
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
    <Show
      when={props.onActivate !== undefined}
      fallback={
        <div
          class={
            props.size === 'inPlay'
              ? 'flex h-full w-full flex-col gap-1 overflow-visible'
              : 'flex w-fit max-w-full flex-col gap-1 overflow-visible'
          }
        >
          {body}
        </div>
      }
    >
      <button
        type="button"
        disabled={props.disabled}
        aria-pressed={props.selected === true}
        class={cx(
          'focus-visible:ring-ring relative flex w-fit max-w-full flex-col gap-1 overflow-visible rounded-md text-left outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-40',
          props.selected === true
            ? 'ring-ring ring-2'
            : 'hover:ring-ring hover:ring-2',
        )}
        onClick={() => {
          props.onActivate?.();
        }}
      >
        {body}
      </button>
    </Show>
  );
};
