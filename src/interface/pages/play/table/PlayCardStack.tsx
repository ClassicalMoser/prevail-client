import { cardStackAriaLabel } from '@application';
import type { Accessor, JSX } from 'solid-js';
import { CardBackPile } from './CardBackPile';

/** Discard, burnt, or played: a card-back pile with its count and name. */
export function PlayCardStack(props: {
  label: Accessor<string>;
  count: Accessor<number>;
}): JSX.Element {
  return (
    <section
      class="flex flex-col items-center gap-1"
      aria-label={cardStackAriaLabel(props.label(), props.count())}
    >
      <CardBackPile count={props.count()} />
      <span class="font-display text-[0.65rem] tracking-widest text-ink uppercase">
        {props.label()}
      </span>
    </section>
  );
}
