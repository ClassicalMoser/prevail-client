import { sideHandLabel } from '@application';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { CardBackPile } from './CardBackPile';

/**
 * One side's hand as a count and a card back.
 * Faces stay hidden here. A readable hand is the strip at that side's belt.
 */
export function PlayOpponentHand(props: {
  side: Accessor<PlayerSide>;
  count: Accessor<number>;
}): JSX.Element {
  return (
    <Show when={props.count() > 0}>
      <div
        class="pointer-events-none relative z-2 inline-flex shrink-0 items-center justify-center gap-2 py-0.5"
        aria-label={sideHandLabel(props.side(), props.count())}
      >
        <CardBackPile count={props.count()} showCount={false} />
        <span class="font-display text-lg leading-none tracking-wide text-ink tabular-nums">
          {props.count()}
        </span>
      </div>
    </Show>
  );
}
