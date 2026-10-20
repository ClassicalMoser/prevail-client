import type { InitiativeEdge } from '@application';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/**
 * The initiative marker: one round face on the board's side rail.
 * Near is the bottom belt of this orientation. Far is the other belt.
 * The same face travels; it is not a second copy.
 */
export function PlayInitiativeMark(props: {
  edge: Accessor<InitiativeEdge | undefined>;
  /** Full sentence for the accessible name. The face just says Initiative. */
  label: Accessor<string>;
}): JSX.Element {
  return (
    <Show when={props.edge()}>
      {(edge) => (
        <div class="pointer-events-none relative w-24 shrink-0 self-stretch">
          <p
            class="border-border bg-foreground text-background font-display absolute left-1/2 grid size-[5.5rem] -translate-x-1/2 place-items-center rounded-full border px-2 text-center text-[0.62rem] font-semibold tracking-wide uppercase transition-[top] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{
              top: edge() === 'near' ? 'calc(100% - 5.85rem)' : '0.35rem',
            }}
            aria-label={props.label()}
          >
            Initiative
          </p>
        </div>
      )}
    </Show>
  );
}
