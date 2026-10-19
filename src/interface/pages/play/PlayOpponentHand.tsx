import { opponentHandLabel } from '@application';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { CardBackPile } from './CardBackPile';

/** Opponent hand count beside the same card-back pile the seat stacks use. */
export function PlayOpponentHand(props: {
  count: Accessor<number>;
}): JSX.Element {
  return (
    <Show when={props.count() > 0}>
      <div
        class="pointer-events-none relative z-2 inline-flex shrink-0 items-center justify-center gap-2 py-0.5"
        aria-label={opponentHandLabel(props.count())}
      >
        <CardBackPile count={props.count()} showCount={false} />
        <span class="font-display text-lg leading-none tracking-wide text-ink tabular-nums">
          {props.count()}
        </span>
      </div>
    </Show>
  );
}
