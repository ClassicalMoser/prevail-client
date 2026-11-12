import type { CellHighlight } from '@application';
import type { BoardCellViewProps } from './types';

/** Shared wash used by legal, selected, and preview. Idle cells add nothing. */
const cellWash =
  "after:pointer-events-none after:absolute after:inset-[4%] after:z-120 after:rounded-[0.2rem] after:content-['']";

/**
 * The grid fills the square frame. Column and row counts are CSS variables
 * set from {@link boardGridLayout}, so this string does not know the board size.
 */
const boardGridClass =
  'relative grid h-auto max-h-full w-[min(100%,calc(100cqh*var(--board-cols)/var(--board-rows)))] max-w-full bg-felt bg-repeat shadow-[0_0.25rem_0.85rem_color-mix(in_oklab,var(--color-side-black)_16%,transparent)] [aspect-ratio:var(--board-cols)/var(--board-rows)] [background-size:calc(100%/var(--board-cols))_calc(100%/var(--board-rows))] [grid-template-columns:repeat(var(--board-cols),1fr)] [grid-template-rows:repeat(var(--board-rows),1fr)]';

function cellHighlightClass(
  highlight: CellHighlight | 'preview' | 'none' | undefined,
): string {
  if (highlight === 'legal') {
    const legal = `${cellWash} after:bg-legal/12 after:shadow-[inset_0_0_0_2px_color-mix(in_oklab,var(--color-legal)_75%,transparent)]`;
    return legal;
  }
  if (highlight === 'selected') {
    const selected = `${cellWash} after:bg-selected/18 after:shadow-[inset_0_0_0_2px_color-mix(in_oklab,var(--color-selected)_95%,transparent)]`;
    return selected;
  }
  if (highlight === 'preview') {
    const preview = `${cellWash} after:bg-ring/18 after:shadow-[inset_0_0_0_2px_color-mix(in_oklab,var(--ring)_80%,transparent)]`;
    return preview;
  }
  const none = '';
  return none;
}

/**
 * Cell chrome: the tile image fills the button, and the wash sits on top.
 * A facing picker overflows so the arrows are visible, and a legal wash
 * drops its shadow so it does not fight the arrows.
 */
function boardCellClass(view: BoardCellViewProps | undefined): string {
  const facing = view?.facingPicker === true;
  const wash = cellHighlightClass(view?.highlight);
  const frame = facing ? 'z-2 overflow-visible' : 'overflow-hidden';
  const soften =
    facing && view?.highlight === 'legal' ? 'after:shadow-none' : '';
  const cellClass = `relative m-0 box-border min-w-0 cursor-pointer border-0 bg-transparent p-0 [&_img:first-child]:block [&_img:first-child]:h-full [&_img:first-child]:w-full [&_img:first-child]:object-cover ${frame} ${wash} ${soften}`;
  return cellClass;
}

export { boardCellClass, boardGridClass };
