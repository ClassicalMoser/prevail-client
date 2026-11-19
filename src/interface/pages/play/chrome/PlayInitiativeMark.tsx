import type { InitiativeEdge } from '@application';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/**
 * The initiative marker: one round silver coin in the rail, beside the cards
 * in play, level with the mat of the side that holds initiative. Near is the
 * bottom mat of this orientation. Far is the other.
 * The same face travels; it is not a second copy.
 * `metal-round` lights it with radial crescents, so it stays round at any size.
 */
// The player sees a round silver coin beside the cards in play, by their own
// mat or the opponent's: the side that holds initiative goes first in every
// phase (§4.1). Mounted by `PlayPage` and `BotVsBotPage`.
// TODO(wrong): `heading font-semibold` resolves to Pagella Bold, which MATERIALS.md forbids (Pagella is regular only).
export function PlayInitiativeMark(props: {
  /** Which mat the coin rests by, or nothing before a round has a side. */
  edge: Accessor<InitiativeEdge | undefined>;
  /** Full sentence, read by a screen reader. The face just says Initiative. */
  label: Accessor<string>;
}): JSX.Element {
  return (
    // No edge, no coin: before a round has initiative nothing is drawn.
    <Show when={props.edge()}>
      {(edge) => (
        // The coin is a fitting, not a control, so it takes no pointer events
        // and does not answer a hover (MATERIALS.md Controls).
        <div class="pointer-events-none relative w-[calc(var(--u,3.875rem)*1.5)] shrink-0 self-stretch">
          <p
            class="metal-round heading absolute left-1/2 grid size-[calc(var(--u,3.875rem)*1.4)] -translate-x-1/2 place-items-center rounded-full px-[calc(var(--u,3.875rem)*0.19)] text-center text-[calc(var(--u,3.875rem)*0.16)] font-semibold tracking-wide transition-[top] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            // The coin slides to the other mat when initiative changes hands,
            // centred on the mat's half of the column; `motion-reduce` snaps
            // it for a player who cut motion.
            style={{
              top:
                edge() === 'near'
                  ? 'calc(75% - var(--u,3.875rem) * 0.7)'
                  : 'calc(25% - var(--u,3.875rem) * 0.7)',
            }}
          >
            {/* The face says Initiative; the sentence is text a screen reader
                reads, since a name on a plain `<p>` would be dropped. */}
            <span aria-hidden="true">Initiative</span>
            <span class="sr-only">{props.label()}</span>
          </p>
        </div>
      )}
    </Show>
  );
}
