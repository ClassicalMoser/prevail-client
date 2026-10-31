import { cardStackAriaLabel } from '@application';
import type { Accessor, JSX } from 'solid-js';
import { CardBackPile } from './CardBackPile';

/** Discard, burnt, or played: a card-back pile with its count and name.
 * The card takes two thirds of its share of the rail, and stops at 6rem.
 */
export function PlayCardStack(props: {
  label: Accessor<string>;
  count: Accessor<number>;
}): JSX.Element {
  return (
    <section
      class="flex min-w-0 flex-1 flex-col items-center gap-1"
      aria-label={cardStackAriaLabel(props.label(), props.count())}
    >
      <div class="w-2/3 max-w-24">
        <CardBackPile count={props.count()} />
      </div>
      <span class="font-display text-[0.65rem] tracking-widest text-side-black uppercase">
        {props.label()}
      </span>
    </section>
  );
}
