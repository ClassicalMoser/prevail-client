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
// The player sees how many cards the opponent holds, face down (§11: the hand
// is the army's will to fight). Mounted by `PlayPage` above the board.
export function PlayOpponentHand(props: {
  /** The opponent's side. */
  side: Accessor<PlayerSide>;
  /** How many cards the opponent holds. */
  count: Accessor<number>;
}): JSX.Element {
  return (
    <div
      // It is a readout, not a control, so it takes no pointer events.
      class="pointer-events-none relative z-2 inline-flex shrink-0 items-center justify-center gap-2 py-0.5"
      data-hand={props.side()}
    >
      {/* The readout is a picture and a number, so its name and size are
          text a screen reader reads; the pictured count is hidden from it. */}
      <span class="sr-only">{sideHandLabel(props.side(), props.count())}</span>
      {/* The count is printed beside the back, so the back omits its own. */}
      <div class="w-[clamp(3rem,7.5cqw,6rem)]" aria-hidden="true">
        <CardBackPile count={props.count()} showCount={false} />
      </div>
      <span
        aria-hidden="true"
        class="record rounded-sm px-1.5 py-0.5 font-medium text-lg leading-none tracking-wide text-foreground tabular-nums"
      >
        {props.count()}
      </span>
    </div>
  );
}
