import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/**
 * Two columns under the play header.
 * The rail is a quarter of the table: piles and both in-play slabs, always.
 * The play column is the rest: a hand band, the board, a hand band.
 * Hands drop when the game is over. The rail does not.
 * The column is the hand's size container, so a long row shrinks to the width.
 */
// The player sees the table laid out the same way at every seat: piles and the
// cards in play on the left, hands above and below the board on the right.
// Mounted by `PlayPage` and `BotVsBotPage`, which pass each part in. It decides
// no content, only where each part sits.
export function PlayTableFrame(props: {
  /** Whether the two hand bands show; they drop when the game is over. */
  hands: Accessor<boolean>;
  /** The far seat's piles, at the top of the rail. */
  farPiles: JSX.Element;
  /** The near seat's piles, at the bottom of the rail. */
  nearPiles: JSX.Element;
  /** Both seats' in-play slabs, between the two pile sets. */
  inPlay: JSX.Element;
  /** The far seat's hand, above the board. */
  farHand: JSX.Element;
  /** The near seat's hand, below the board. */
  nearHand: JSX.Element;
  /** The board, in the middle of the play column. */
  board: JSX.Element;
  /** The initiative coin, on the board's side rail. */
  initiative: JSX.Element;
}): JSX.Element {
  return (
    <div class="@container-size grid min-h-0 min-w-0 flex-1 grid-cols-[minmax(0,1fr)_minmax(0,3fr)] overflow-visible">
      {/* The rail is a landmark beside the board: piles and cards in play. */}
      <aside class="flex min-h-0 min-w-0 flex-col gap-2 px-2 py-2">
        <div class="shrink-0">{props.farPiles}</div>
        {props.inPlay}
        <div class="shrink-0">{props.nearPiles}</div>
      </aside>
      <div class="@container-size flex min-h-0 min-w-0 flex-col overflow-visible">
        {/* The far hand sits above the board and under the near hand's z. */}
        <Show when={props.hands()}>
          <div class="z-2 flex min-h-9 shrink-0 items-end justify-center overflow-visible">
            {props.farHand}
          </div>
        </Show>
        <div class="flex min-h-0 min-w-0 flex-1 flex-row items-stretch overflow-visible">
          <div class="@container-size flex min-h-0 min-w-0 flex-1 items-center justify-center">
            {props.board}
          </div>
          {props.initiative}
        </div>
        {/* The near hand stacks highest, so its lifted card clears. */}
        <Show when={props.hands()}>
          <div class="z-6 flex min-h-9 shrink-0 items-start justify-center overflow-visible">
            {props.nearHand}
          </div>
        </Show>
      </div>
    </div>
  );
}
