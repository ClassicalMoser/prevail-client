import { Show } from 'solid-js';
import type { JSX } from 'solid-js';

/**
 * A pile of card backs. The box is the card; the parent sets the width.
 * A second sheet peeks out above while the pile has cards. Both are centred
 * across the box, so a label centred under the pile sits under the card.
 * The face is the leather map on the madder dye.
 */
// TODO(composition): the empty pile is `bg-paper/80` with `border` strokes: paper is a printed card (MATERIALS.md Materials), a translucent texture is an opacity not a tier, and a `border` is a stroke where an edge is shade (UI.md Materials).
// Mounted by `PlayCardStack` and `PlayOpponentHand`. The player sees a pile of
// card backs, or a faint outline when it is empty.
export function CardBackPile(props: {
  /** How many cards the pile holds; zero shows the empty outline. */
  count: number;
  /** The hand prints its count beside the pile. */
  showCount?: boolean;
}): JSX.Element {
  // A pile with cards shows a second sheet and a dyed back; an empty one shows
  // only an outline, so the table keeps its places.
  const filled = (): boolean => props.count > 0;
  const showCount = (): boolean => props.showCount !== false;
  const front = (): string =>
    filled()
      ? 'texture-leather-30 border-bronze/60 bg-card-back text-side-white'
      : 'border-bronze/40 bg-paper/80 text-side-black';
  return (
    // The pile is decoration: its owner names it and counts it, so the pile
    // itself is hidden from a screen reader.
    // It is the card a flight leaves from or lands on (`data-card-face`).
    <div class="relative aspect-5/7 w-full" aria-hidden="true" data-card-face>
      <Show when={filled()}>
        <span class="texture-leather-30 absolute top-0 left-[6%] h-[88%] w-[88%] rounded-[0.15rem] border border-bronze/40 bg-card-back-edge" />
      </Show>
      <span
        class={`absolute bottom-0 left-[6%] grid h-[88%] w-[88%] place-items-center rounded-[0.15rem] border font-medium text-base shadow-sm ${front()}`}
      >
        <span class="pointer-events-none absolute inset-[0.2rem] rounded-[0.08rem] border border-bronze/45" />
        <Show when={showCount()}>
          <span class="relative">{props.count}</span>
        </Show>
      </span>
    </div>
  );
}
