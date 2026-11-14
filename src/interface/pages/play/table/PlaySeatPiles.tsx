import type { SideCardEconomy } from '@application';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import type { Accessor, JSX } from 'solid-js';
import { PlayCardStack } from './PlayCardStack';

/** Discard / burnt / played stacks for one seat — always visible on the table. */
export function PlaySeatPiles(props: {
  economy: Accessor<SideCardEconomy>;
  /** The seat these piles belong to. */
  side: PlayerSide;
  /** Visually flip layout for the far seat. */
  align?: 'start' | 'end';
}): JSX.Element {
  return (
    <div
      class="flex w-full min-w-0 flex-nowrap items-end justify-center gap-1"
      classList={{ 'justify-end': props.align === 'end' }}
      aria-label="Card piles"
    >
      <PlayCardStack
        label={() => 'Discard'}
        pile={`discard-${props.side}`}
        count={() => props.economy().discarded}
      />
      <PlayCardStack
        label={() => 'Burnt'}
        count={() => props.economy().burnt}
      />
      <PlayCardStack
        label={() => 'Played'}
        pile={`played-${props.side}`}
        count={() => props.economy().played}
      />
    </div>
  );
}
