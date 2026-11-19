import { sideHandLabel } from '@application';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import type { Accessor, JSX } from 'solid-js';
import { PlayCardStack } from './PlayCardStack';

/**
 * One side's hand, face down: a pile like every other on the table, its count
 * on the back and "Hand" on its tag. A readable hand is the strip at that
 * side's belt. The pile keeps its place at zero, so the band above the board
 * does not collapse. It is as wide as one pile's share of the seat's rail, so
 * its card matches theirs.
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
      // It is a readout, not a control, so it takes no pointer events. Card
      // flights find the hand by `data-hand`.
      class="pointer-events-none relative z-2 flex w-[calc(var(--u,3.875rem)*2.32)] shrink-0 justify-center py-0.5"
      data-hand={props.side()}
    >
      <PlayCardStack
        label={() => 'Hand'}
        count={props.count}
        name={() => sideHandLabel(props.side(), props.count())}
      />
    </div>
  );
}
