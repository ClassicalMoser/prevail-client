import { Show } from 'solid-js';
import type { JSX } from 'solid-js';

/**
 * A short pile of card backs on the limestone table.
 * One quiet sheet when empty, a second sheet behind it when the pile has cards.
 */
export function CardBackPile(props: {
  count: number;
  /** The hand prints its count beside the pile. */
  showCount?: boolean;
}): JSX.Element {
  const filled = (): boolean => props.count > 0;
  const showCount = (): boolean => props.showCount !== false;
  const front = (): string =>
    filled()
      ? 'border-bronze/60 bg-card-back text-paper'
      : 'border-bronze/40 bg-paper/80 text-ink';
  return (
    <div class="relative h-16 w-12" aria-hidden="true">
      <Show when={filled()}>
        <span class="absolute top-0 right-0 h-14 w-10 rounded-[0.15rem] border border-bronze/40 bg-card-back-edge" />
      </Show>
      <span
        class={`absolute bottom-0 left-0 grid h-14 w-10 place-items-center rounded-[0.15rem] border font-display text-sm shadow-sm ${front()}`}
      >
        <span class="pointer-events-none absolute inset-[0.2rem] rounded-[0.08rem] border border-bronze/45" />
        <Show when={showCount()}>
          <span class="relative">{props.count}</span>
        </Show>
      </span>
    </div>
  );
}
