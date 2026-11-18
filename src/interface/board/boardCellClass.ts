import type { CellHighlight } from '@application';
import type { BoardCellViewProps } from './types';

/**
 * The wash's shape, shared by every state: a soft pool of light on the tile,
 * feathered at its edge by a blur, never a hard rim. It is blended soft light,
 * so it tints the tile and its grain shows through. In forced colours, where
 * washes vanish, each state is a system-colour outline instead, dotted, solid,
 * double or dashed, and unblurred.
 */
const washShape =
  'pointer-events-none absolute inset-[12%] rounded-sm mix-blend-soft-light blur-sm forced-colors:blur-none';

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
// none. The wash alone tells the states apart: gold where the choice is
// legal, white light while the pointer is on a legal cell, woad once chosen.
function highlightWash(
  highlight: CellHighlight | 'preview' | 'none' | undefined,
): string | undefined {
  // A legal cell is a place the staged choice may go.
  if (highlight === 'legal') {
    const legal = `${washShape} bg-legal/85 group-hover/cell:bg-hovered/85 forced-colors:[outline:2px_dotted_Highlight]`;

    // The caller gets the legal wash.
    return legal;
  }

  // The cell the player has picked.
  if (highlight === 'selected') {
    const selected = `${washShape} bg-chosen forced-colors:[outline:2px_solid_Highlight]`;

    // The caller gets the selected wash.
    return selected;
  }

  // A unit with no place yet in the support check, which routs without one.
  if (highlight === 'exposed') {
    const exposed = `${washShape} bg-exposed/85 forced-colors:[outline:3px_double_Highlight]`;

    // The caller gets the exposed wash.
    return exposed;
  }

  // A cell a ranged attack could reach, shown while the player looks at it.
  if (highlight === 'preview') {
    const preview = `${washShape} bg-ring/60 forced-colors:[outline:2px_dashed_Highlight]`;

    // The caller gets the in-range wash.
    return preview;
  }

  // An idle cell is the bare tile.
  return undefined;
}

/**
 * A unit commanded this round: a faint woad, quieter than a chosen cell so a
 * board of them stays calm. The cell's name already says which command, so
 * forced colours draw nothing for it.
 */
const commandedWash = `${washShape} bg-chosen/55 forced-colors:hidden`;

/**
 * Two units engaged in one space (§6.1.1), whose melee is still to be fought:
 * the red of an exposed unit, so the fights on the board read at a glance. The
 * cell's name already names both units of the pair, so forced colours draw
 * nothing more for it.
 */
const engagedWash = `${washShape} bg-exposed/85 forced-colors:hidden`;

/**
 * The classes of a cell's wash, its own layer between the tile and the
 * tokens, or nothing when the cell wears none. A facing picker wears none:
 * its darts already say the cell is in play. A choice on the cell outranks
 * an engagement, which outranks a unit having been commanded.
 */
function cellWashClass(
  view: BoardCellViewProps | undefined,
): string | undefined {
  // The darts are the cell's mark while a facing is chosen.
  if (view?.facingPicker === true) {
    return undefined;
  }
  const choice = highlightWash(view?.highlight);
  if (choice !== undefined) {
    return choice;
  }

  // An engaged pair is the board's fight; it shows red.
  if (view?.units.some((unit) => unit.engaged) === true) {
    return engagedWash;
  }

  // A commanded unit's faint woad, else the bare tile.
  const commanded = view?.units.some((unit) => unit.commanded === true);
  return commanded === true ? commandedWash : undefined;
}

/**
 * Cell chrome: the tile image fills the cell. The cell is its own stacking
 * context, so its layers stack in the order `BoardCellBody` builds them and
 * none reaches into a neighbour. A facing picker rises above its neighbours
 * and overflows so its darts are visible. Only a cell the player can act on
 * gets the pointing hand.
 */
function boardCellClass(
  view: BoardCellViewProps | undefined,
  actionable: boolean,
): string {
  // While a facing is chosen the darts overflow the cell, so it must not clip.
  const facing = view?.facingPicker === true;
  const frame = facing ? 'z-2 overflow-visible' : 'overflow-hidden';
  const pointer = actionable ? 'cursor-pointer' : '';
  const cellClass = `group/cell relative isolate m-0 box-border min-w-0 ${pointer} border-0 bg-transparent p-0 [&_img:first-child]:block [&_img:first-child]:h-full [&_img:first-child]:w-full [&_img:first-child]:object-cover ${frame}`;

  // The caller gets the whole class string for the cell.
  return cellClass;
}

export { boardCellClass, boardGridClass, cellWashClass };
