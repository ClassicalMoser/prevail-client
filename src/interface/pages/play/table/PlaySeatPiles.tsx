import { seatPilesLabel } from '@application';
import type { SideCardEconomy } from '@application';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import type { Accessor, JSX } from 'solid-js';
import { PlayCardStack } from './PlayCardStack';

/** Discard / burnt / played stacks for one seat — always visible on the table. */
// The player sees where each seat's played, discarded and burnt cards lie.
// Mounted by `PlayPage` and `BotVsBotPage`, two sets in the rail.
export function PlaySeatPiles(props: {
  /** How many cards this seat holds in each place (§10.1). */
  economy: Accessor<SideCardEconomy>;
  /** The seat these piles belong to. */
  side: PlayerSide;
}): JSX.Element {
  return (
    <section
      // The piles go to the rail's two edges and its middle, so the first
      // lines up with the mats below it and the last with the coin.
      class="flex w-full min-w-0 flex-nowrap items-end justify-between gap-1"
      // A named section, so its name is read; the side is in the name because
      // both seats show a discard, a burnt and a played pile.
      aria-label={seatPilesLabel(props.side)}
    >
      <PlayCardStack
        label={() => 'Discard'}
        pile={`discard-${props.side}`}
        count={() => props.economy().discarded}
      />
      {/* Burnt cards are the permanent loss from rallying (§10.3). */}
      <PlayCardStack
        label={() => 'Burnt'}
        count={() => props.economy().burnt}
      />
      <PlayCardStack
        label={() => 'Played'}
        pile={`played-${props.side}`}
        count={() => props.economy().played}
      />
    </section>
  );
}
