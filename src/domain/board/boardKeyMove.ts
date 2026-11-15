import type { BoardOrientation } from './boardOrientation';

/** A cell's place in the canonical grid: row and column, counted from zero. */
interface GridPosition {
  /** The row, counted from the canonical top (row A). */
  row: number;
  /** The column, counted from the canonical left. */
  col: number;
}

/** Where one arrow key moves, in canonical rows and columns. */
const arrowSteps: Record<string, GridPosition> = {
  ArrowUp: { row: -1, col: 0 },
  ArrowDown: { row: 1, col: 0 },
  ArrowLeft: { row: 0, col: -1 },
  ArrowRight: { row: 0, col: 1 },
};

// The last column of a row, or zero for a row that does not exist.
function lastColumn(rowLengths: readonly number[], row: number): number {
  const length = rowLengths[row] ?? 0;
  const last = Math.max(0, length - 1);

  // The caller gets the rightmost canonical column of the row.
  return last;
}

/**
 * Where a grid key moves focus, as the player sees the board. Arrow keys step
 * one cell in the direction of the arrow on screen; Home and End go to the
 * row's left and right ends on screen; Ctrl+Home and Ctrl+End go to the first
 * and last cell on screen (WAI-ARIA grid pattern). A seat whose board is
 * turned half a turn sees every direction reversed, so the keys are mapped
 * through the orientation. Moves stop at the edge. A key the grid does not own
 * answers undefined, so the caller leaves it to the browser.
 *
 * @param key - The `KeyboardEvent.key` value.
 * @param ctrl - Whether Ctrl was held.
 * @param from - The focused cell, in canonical rows and columns.
 * @param rowLengths - How many cells each canonical row holds.
 * @param orientation - How the seat draws the board.
 * @returns The cell to focus, in canonical rows and columns, or undefined.
 */
function boardKeyMove(
  key: string,
  ctrl: boolean,
  from: GridPosition,
  rowLengths: readonly number[],
  orientation: BoardOrientation,
): GridPosition | undefined {
  // Turned half a turn, screen left is canonical right and screen up is
  // canonical down.
  const sign = orientation === 'halfTurn' ? -1 : 1;
  const lastRow = Math.max(0, rowLengths.length - 1);

  // An arrow steps one cell; the edge holds focus where it is.
  const step = arrowSteps[key];
  if (step !== undefined) {
    const row = Math.min(lastRow, Math.max(0, from.row + step.row * sign));
    const col = Math.min(
      lastColumn(rowLengths, row),
      Math.max(0, from.col + step.col * sign),
    );
    const moved: GridPosition = { row, col };

    // The caller gets the neighbour on screen, kept inside its row.
    return moved;
  }
  const toStart = key === 'Home';
  if (!toStart && key !== 'End') {
    // Not a grid key.
    return undefined;
  }

  // Whether the target is the canonical start or end of its line.
  const canonicalStart = toStart === (sign === 1);
  let row = from.row;
  if (ctrl) {
    row = canonicalStart ? 0 : lastRow;
  }
  const col = canonicalStart ? 0 : lastColumn(rowLengths, row);
  const edge: GridPosition = { row, col };

  // The caller gets the screen end of the row, or the screen corner with Ctrl.
  return edge;
}

export { boardKeyMove };
export type { GridPosition };
