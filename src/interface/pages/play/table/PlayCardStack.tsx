import { cardStackAriaLabel } from '@application';
import type { Accessor, JSX } from 'solid-js';
import { CardBackPile } from './CardBackPile';

/** Discard, burnt, played, or a hidden hand: a card-back pile with its count and name.
 * The name is on a hide tag: bare table wood carries no lettering, and
 * nothing more lasting than wood rests on it.
 * The card takes two thirds of its share of the rail, and stops at 6rem.
 */
// The player sees a pile of card backs with its name and size: the discard, the
// burnt cards (§10.3), the played pile (§10.1), or the opponent's hand.
// Mounted by `PlaySeatPiles` and `PlayOpponentHand`.
// `pile` is also a hook for `useCardFlights`.
export function PlayCardStack(props: {
  /** The pile's name, as lettered on its tag. */
  label: Accessor<string>;
  /** How many cards the pile holds. */
  count: Accessor<number>;
  /** Names the pile for the card flights that land on it. */
  pile?: string;
  /**
   * The spoken name, where the tag alone does not say enough (whose hand it
   * is). Defaults to the tag and the count.
   */
  name?: Accessor<string>;
}): JSX.Element {
  return (
    <section
      class="flex min-w-0 flex-1 flex-col items-center gap-1"
      // Flights find a pile by this data attribute, as no other hook names it.
      data-pile={props.pile}
      aria-label={
        props.name?.() ?? cardStackAriaLabel(props.label(), props.count())
      }
    >
      <div class="w-2/3 max-w-[calc(var(--u,3.875rem)*1.55)]">
        <CardBackPile count={props.count()} />
      </div>
      {/* The name is on a hide tag, since bare wood takes no lettering. */}
      <span class="record rounded-sm px-1.5 py-0.5 indent-[0.1em] heading text-[calc(var(--u,3.875rem)*0.168)] tracking-widest text-foreground">
        {props.label()}
      </span>
    </section>
  );
}
