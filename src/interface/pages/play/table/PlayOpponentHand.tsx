import { sideHandLabel } from '@application';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import type { Accessor, JSX } from 'solid-js';
import { CardBackPile } from './CardBackPile';

/**
 * One side's hand as a count and a card back.
 * Faces stay hidden here. A readable hand is the strip at that side's belt.
 * This back follows the stacks, and stops at 6rem.
 * The count stays at zero so the band above the board does not collapse.
 */
export function PlayOpponentHand(props: {
  side: Accessor<PlayerSide>;
  count: Accessor<number>;
}): JSX.Element {
  return (
    <div
      class="pointer-events-none relative z-2 inline-flex shrink-0 items-center justify-center gap-2 py-0.5"
      data-hand={props.side()}
      aria-label={sideHandLabel(props.side(), props.count())}
    >
      <div class="w-[clamp(3rem,7.5cqw,6rem)]">
        <CardBackPile count={props.count()} showCount={false} />
      </div>
      <span class="raised ground-light texture-stone-7 rounded-sm bg-plaster px-1.5 py-0.5 font-display text-lg leading-none tracking-wide text-foreground tabular-nums">
        {props.count()}
      </span>
    </div>
  );
}
