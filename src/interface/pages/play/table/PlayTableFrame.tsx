import type { BoardGridLayout } from '@application';
import { tableMeasure, tableShares } from '@interface/lib';
import { createMemo, createSignal, onCleanup, onMount, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

// The reserve's edge, in pixels: a column of its own at the table's left,
// where the shut drawer's front stands. The table measures in pixels, so this
// is the theme's `--spacing-drawer-edge` (2rem) at the browser's 16px rem.
const reserveEdge = 32;

/**
 * Two columns under the play header, after the reserve's edge.
 * The rail holds the piles and both in-play slabs, always.
 * The play column is the rest: a hand band, the board, a hand band.
 * Hands drop when the game is over. The rail does not.
 * The column is the hand's size container, so a long row shrinks to the width.
 * Every part is sized in board squares: the frame measures itself and sets
 * `--u`, one square in pixels (`tableMeasure`), so the rail, the bands, the
 * coin and the cards shrink with the board and not after it.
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
  /** The initiative coin, in the rail beside the cards in play. */
  initiative: JSX.Element;
  /** The board's rows and columns, which the table is sized around. */
  boardShape: Accessor<BoardGridLayout | undefined>;
  /** The reserve drawer, its front in the edge column, laid over the rail when pulled out. */
  reserve: JSX.Element;
}): JSX.Element {
  // The frame's own size, kept as the window or the page around it changes.
  const [space, setSpace] = createSignal({ width: 0, height: 0 });
  let frameElement: HTMLDivElement | undefined;
  onMount(() => {
    const element = frameElement;
    if (element === undefined) {
      return;
    }
    // The browser reports the new size before it paints, so the first frame
    // is already sized.
    const observer = new ResizeObserver(([entry]) => {
      if (entry !== undefined) {
        setSpace({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    observer.observe(element);
    onCleanup(() => {
      observer.disconnect();
    });
  });
  // One board square, in pixels; nothing until the board is known.
  const square = createMemo((): number | undefined => {
    const shape = props.boardShape();
    if (shape === undefined || shape.colCount === 0) {
      // No board yet, so the shares are left at their defaults.
      return;
    }
    // The reserve's edge is not the table's to lay out.
    const size = tableMeasure({
      width: Math.max(0, space().width - reserveEdge),
      height: space().height,
      columns: shape.colCount,
      rows: shape.rowCount,
    });
    return size;
  });
  // The square and the rail's width, for the parts inside to size from.
  const frameStyle = (): JSX.CSSProperties => {
    const u = square();
    const edge = { '--reserve-edge': `${reserveEdge}px` };
    const style: JSX.CSSProperties =
      u === undefined
        ? edge
        : {
            ...edge,
            '--u': `${u}px`,
            'grid-template-columns': `${reserveEdge}px ${u * tableShares.rail}px minmax(0,1fr)`,
          };

    // The frame's style: empty before the board is known.
    return style;
  };

  // The reserve drawer's width: the edge and the rail, which it covers.
  const drawerStyle = (): JSX.CSSProperties => {
    const u = square();
    const style: JSX.CSSProperties =
      u === undefined
        ? { '--drawer-width': `calc(${reserveEdge}px + 25%)` }
        : { '--drawer-width': `${reserveEdge + u * tableShares.rail}px` };

    // The rail's share of the frame before the board is known.
    return style;
  };

  // The board's cloth: the board and the cloth's spread beyond it on every
  // side, in squares; before the board is known it takes the row.
  const clothStyle = (): JSX.CSSProperties => {
    const u = square();
    const columns = props.boardShape()?.colCount ?? 0;
    const spread = u === undefined ? 0 : u * tableShares.spread;
    const style: JSX.CSSProperties =
      u === undefined
        ? { flex: '1 1 0%' }
        : { width: `${u * columns + 2 * spread}px`, padding: `${spread}px` };

    // The cloth's size, or the row's before the board is known.
    return style;
  };

  // The board's row is the board's own height and the cloth's spread above
  // and below it, in squares.
  const boardRowStyle = (): JSX.CSSProperties => {
    const u = square();
    const rows = props.boardShape()?.rowCount ?? 0;
    const style: JSX.CSSProperties =
      u === undefined
        ? { flex: '1 1 0%' }
        : { height: `${u * (rows + 2 * tableShares.spread)}px` };

    // Before the board is known the row takes the space, as it did.
    return style;
  };

  return (
    <div
      ref={(element) => {
        frameElement = element;
      }}
      class="@container-size relative grid min-h-0 min-w-0 flex-1 grid-cols-[32px_minmax(0,1fr)_minmax(0,3fr)] overflow-visible"
      style={frameStyle()}
    >
      {/* The rail is a landmark beside the board: piles and cards in play. */}
      <aside class="col-start-2 flex min-h-0 min-w-0 flex-col gap-2 px-2 py-2">
        <div class="shrink-0">{props.farPiles}</div>
        {/* The cards in play, and beside them, toward the board, the */}
        {/* initiative coin's own column, kept when no round has a side, */}
        {/* so the mats never move. */}
        <div class="flex min-h-0 flex-1 flex-row">
          {props.inPlay}
          {/* As wide as a pile, so the coin is centred under the last. */}
          <div class="flex w-[calc(var(--u,3.875rem)*1.55)] shrink-0">
            {props.initiative}
          </div>
        </div>
        <div class="shrink-0">{props.nearPiles}</div>
      </aside>
      {/* The reserve is pulled out over the rail from its edge, above the */}
      {/* hands. The frame is the drawer's host; only the drawer itself */}
      {/* takes the pointer. */}
      <div
        class="pointer-events-none absolute inset-0 z-7"
        style={drawerStyle()}
      >
        {props.reserve}
      </div>
      {/* The board's row is exactly the board's height and its cloth's */}
      {/* spread, and the two hand bands share what is left, so each band's */}
      {/* inner edge is the cloth's edge: a hand sized and cut by its band */}
      {/* follows the board. */}
      <div class="@container-size col-start-3 flex min-h-0 min-w-0 flex-col justify-center overflow-visible">
        {/* The far hand sits above the board and under the near hand's z. */}
        <Show when={props.hands()}>
          <div class="z-2 flex min-h-9 flex-1 items-end justify-center overflow-visible">
            {props.farHand}
          </div>
        </Show>
        {/* The board sits mid-table on its cloth. */}
        <div
          class="flex min-h-0 min-w-0 shrink-0 flex-row items-stretch justify-center overflow-visible"
          style={boardRowStyle()}
        >
          {/* The board lies on a purple cloth spread just beyond it; the */}
          {/* cards stay on the wood (MATERIALS.md: cloth may lie on */}
          {/* anything). */}
          <div
            class="raised ground-dark texture-fabric-30 flex min-h-0 min-w-0 shrink-0 bg-purple"
            style={clothStyle()}
          >
            <div class="@container-size flex min-h-0 min-w-0 flex-1 items-center justify-center">
              {props.board}
            </div>
          </div>
        </div>
        {/* The near hand stacks highest, so its lifted card clears. */}
        <Show when={props.hands()}>
          <div class="z-6 flex min-h-9 flex-1 items-start justify-center overflow-visible">
            {props.nearHand}
          </div>
        </Show>
      </div>
    </div>
  );
}
