import { getCoordinateLayout } from '@classicalmoser/prevail-rules/domain';
import type { Board, Coordinate } from '@classicalmoser/prevail-rules/domain';

/** Rows of coordinates, plus the counts the grid CSS variables use. */
interface BoardGridLayout {
  /** Coordinates, one list per row, in reading order. */
  rows: Coordinate[][];
  /** How many rows, for `--board-rows`. */
  rowCount: number;
  /** The widest row, for `--board-cols`. */
  colCount: number;
}

/**
 * Canonical grid order, as the rules lay the board out: one row per row
 * letter, its cells in column order. An empty or missing board is zero rows.
 * The component hides itself in that case. This does not know about seat
 * orientation. The frame rotates the whole grid later. Read by
 * `BoardComponent`.
 */
function boardGridLayout(board: Board | undefined): BoardGridLayout {
  // Before the board exists nothing is laid out, and the component draws none.
  if (board === undefined) {
    const empty: BoardGridLayout = { rows: [], rowCount: 0, colCount: 0 };

    // The caller gets an empty layout.
    return empty;
  }

  // The rules know the board's rows and columns, so the grid reads like the
  // board: letters down, numbers across.
  const layout = getCoordinateLayout(board);
  const rows = layout.rowLetters.map((row) =>
    layout.columnNumbers.map((column) => layout.createCoordinate(row, column)),
  );
  const grid: BoardGridLayout = {
    rows,
    rowCount: layout.rowLetters.length,
    colCount: layout.columnNumbers.length,
  };

  // The caller gets the rows and the size the grid's CSS variables need.
  return grid;
}

export { boardGridLayout };
export type { BoardGridLayout };
