import { cardStackAriaLabel } from '@application';
import type { Accessor, JSX } from 'solid-js';
import { CardBackPile } from './CardBackPile';

/** Discard, burnt, or played: a card-back pile with its count and name.
 * The name is on a hide tag: bare table wood carries no lettering, and
 * nothing more lasting than wood rests on it.
 * The card takes two thirds of its share of the rail, and stops at 6rem.
 */
export function PlayCardStack(props: {
  label: Accessor<string>;
  count: Accessor<number>;
  /** Names the pile for the card flights that land on it. */
  pile?: string;
}): JSX.Element {
  return (
    <section
      class="flex min-w-0 flex-1 flex-col items-center gap-1"
      data-pile={props.pile}
      aria-label={cardStackAriaLabel(props.label(), props.count())}
    >
      <div class="w-2/3 max-w-24">
        <CardBackPile count={props.count()} />
      </div>
      <span class="record rounded-sm px-1.5 py-0.5 font-display text-[0.65rem] tracking-widest text-foreground uppercase">
        {props.label()}
      </span>
    </section>
  );
}
