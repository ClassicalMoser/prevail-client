import type { CellHighlight } from '@application';
import type { BoardCellViewProps } from './types';

/** Shared wash used by legal, selected, and preview. Idle cells add nothing. */
// The wash alone tells the states apart: it is there or not, and selected is
// a deeper wash than legal or preview. In forced colours, where washes
// vanish, each state is a system-colour outline instead, dotted, solid or
// dashed.
// TODO(composition): `--color-legal`, `--color-selected` and `--color-lit` are raw `rgb()` in the theme, where UI.md says no raw colour outside the theme.
const cellWash =
  "after:pointer-events-none after:absolute after:inset-[4%] after:z-120 after:rounded-[0.2rem] after:content-['']";

/**
 * The grid fills the square frame. Column and row counts are CSS variables
 * set from {@link boardGridLayout}, so this string does not know the board size.
 */
// The board's ground. `bg-felt` is a green cloth. MATERIALS.md names the play
// table as oak, so green felt is a surface the standard did not choose.
// TODO(wrong): the felt is green earth, which the author rejected, and its shadow falls straight down (`0 0.25rem`) where MATERIALS.md has one light, from the upper left.
const boardGridClass =
  'relative grid h-auto max-h-full w-[min(100%,calc(100cqh*var(--board-cols)/var(--board-rows)))] max-w-full bg-felt bg-repeat shadow-[0_0.25rem_0.85rem_color-mix(in_oklab,var(--color-side-black)_16%,transparent)] [aspect-ratio:var(--board-cols)/var(--board-rows)] [background-size:calc(100%/var(--board-cols))_calc(100%/var(--board-rows))] [grid-template-columns:repeat(var(--board-cols),1fr)] [grid-template-rows:repeat(var(--board-rows),1fr)]';

// Which wash a cell wears: legal, selected or in-range preview; idle cells wear
// none. Only `boardCellClass` calls it.
function cellHighlightClass(
  highlight: CellHighlight | 'preview' | 'none' | undefined,
): string {
  // A legal cell is a place the staged choice may go.
  if (highlight === 'legal') {
    const legal = `${cellWash} after:bg-legal/20 forced-colors:after:[outline:2px_dotted_Highlight]`;

    // The caller gets the legal wash.
    return legal;
  }

  // The cell the player has picked.
  if (highlight === 'selected') {
    const selected = `${cellWash} after:bg-selected/35 forced-colors:after:[outline:2px_solid_Highlight]`;

    // The caller gets the selected wash.
    return selected;
  }

  // A cell a ranged attack could reach, shown while the player looks at it.
  if (highlight === 'preview') {
    const preview = `${cellWash} after:bg-ring/25 forced-colors:after:[outline:2px_dashed_Highlight]`;

    // The caller gets the in-range wash.
    return preview;
  }
  const none = '';

  // An idle cell is the bare tile.
  return none;
}

/**
 * Cell chrome: the tile image fills the button, and the wash sits on top.
 * A facing picker overflows so its darts are visible. Only a cell the player
 * can act on gets the pointing hand.
 */
function boardCellClass(
  view: BoardCellViewProps | undefined,
  actionable: boolean,
): string {
  // While a facing is chosen the darts overflow the cell, so it must not clip.
  const facing = view?.facingPicker === true;
  const wash = cellHighlightClass(view?.highlight);
  const frame = facing ? 'z-2 overflow-visible' : 'overflow-hidden';

  const pointer = actionable ? 'cursor-pointer' : '';
  const cellClass = `relative m-0 box-border min-w-0 ${pointer} border-0 bg-transparent p-0 [&_img:first-child]:block [&_img:first-child]:h-full [&_img:first-child]:w-full [&_img:first-child]:object-cover ${frame} ${wash}`;

  // The caller gets the whole class string for the cell.
  return cellClass;
}

export { boardCellClass, boardGridClass };
