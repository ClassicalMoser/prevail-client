import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/**
 * Two columns under the play header.
 * The rail is a quarter of the table: piles and both in-play slabs, always.
 * The play column is the rest: a hand band, the board, a hand band.
 * Hands drop when the game is over. The rail does not.
 * The column is the hand's size container, so a long row shrinks to the width.
 */
export function PlayTableFrame(props: {
  hands: Accessor<boolean>;
  farPiles: JSX.Element;
  nearPiles: JSX.Element;
  inPlay: JSX.Element;
  farHand: JSX.Element;
  nearHand: JSX.Element;
  board: JSX.Element;
  initiative: JSX.Element;
}): JSX.Element {
  return (
    <div class="@container-size grid min-h-0 min-w-0 flex-1 grid-cols-[minmax(0,1fr)_minmax(0,3fr)] overflow-visible">
      <aside class="flex min-h-0 min-w-0 flex-col gap-2 px-2 py-2">
        <div class="shrink-0">{props.farPiles}</div>
        {props.inPlay}
        <div class="shrink-0">{props.nearPiles}</div>
      </aside>
      <div class="@container-size flex min-h-0 min-w-0 flex-col overflow-visible">
        <Show when={props.hands()}>
          <div class="z-2 flex min-h-[2.25rem] shrink-0 items-end justify-center overflow-visible">
            {props.farHand}
          </div>
        </Show>
        <div class="flex min-h-0 min-w-0 flex-1 flex-row items-stretch overflow-visible">
          <div class="@container-size flex min-h-0 min-w-0 flex-1 items-center justify-center">
            {props.board}
          </div>
          {props.initiative}
        </div>
        <Show when={props.hands()}>
          <div class="z-6 flex min-h-[2.25rem] shrink-0 items-start justify-center overflow-visible">
            {props.nearHand}
          </div>
        </Show>
      </div>
    </div>
  );
}
