import type { Board } from '@classicalmoser/prevail-rules/domain';

/**
 * A coordinate is `row-column`, for example `C-4`.
 * The grid sorts letters down the rows and numbers across the columns.
 * Throws when a key is not that shape: the board map is the only caller,
 * and a bad key would place a cell in the wrong row.
 */
function parseCellCoordinate(cellCoordinate: string): {
  row: string;
  column: string;
} {
  const [row, column] = cellCoordinate.split('-');
  if (row === undefined || column === undefined) {
    throw new Error(`Invalid cell coordinate: ${cellCoordinate}`);
  }

  const parsed = { row, column };
  return parsed;
}

// The row letter of a coordinate, for sorting cells into rows.
function coordinateRow(cellCoordinate: string): string {
  const row = parseCellCoordinate(cellCoordinate).row;

  // The caller gets the letter.
  return row;
}

// The column number of a coordinate, for ordering cells within a row.
function coordinateColumn(cellCoordinate: string): string {
  const column = parseCellCoordinate(cellCoordinate).column;

  // The caller gets the number, as text.
  return column;
}

/** Rows of coordinate keys, plus the counts the grid CSS variables use. */
interface BoardGridLayout {
  /** Coordinates, one list per row, in reading order. */
  rows: string[][];
  /** How many rows, for `--board-rows`. */
  rowCount: number;
  /** The widest row, for `--board-cols`. */
  colCount: number;
}

/**
 * Canonical grid order: row letter, then column number.
 * An empty or missing board is zero rows. The component hides itself in that case.
 * This does not know about seat orientation. The frame rotates the whole grid later.
 */
function boardGridLayout(board: Board | undefined): BoardGridLayout {
  // Before the board exists nothing is laid out, and the component draws none.
  const boardMap = board?.board;
  if (!boardMap) {
    const empty: BoardGridLayout = { rows: [], rowCount: 0, colCount: 0 };

    // The caller gets an empty layout.
    return empty;
  }
  const cellCoordinates = Object.keys(boardMap);

  // Letters run down and numbers across, so the grid reads like the board.
  const sorted = cellCoordinates.toSorted((cellA, cellB) => {
    const rowA = coordinateRow(cellA);
    const rowB = coordinateRow(cellB);
    if (rowA !== rowB) {
      const byRow = rowA.localeCompare(rowB);
      return byRow;
    }
    const byColumn =
      Number(coordinateColumn(cellA)) - Number(coordinateColumn(cellB));
    return byColumn;
  });

  // Cells that share a row letter are grouped, so the grid can lay out a row at
  // a time.
  const rows = sorted.reduce<string[][]>((acc, coord) => {
    const row = coordinateRow(coord);
    const last = acc.at(-1);
    const firstInLast = last?.[0];
    if (
      last === undefined ||
      firstInLast === undefined ||
      coordinateRow(firstInLast) !== row
    ) {
      acc.push([coord]);
    } else {
      last.push(coord);
    }
    return acc;
  }, []);

  const rowCount = rows.length;
  const colCount = rows.reduce((max, row) => Math.max(max, row.length), 0);
  const layout: BoardGridLayout = { rows, rowCount, colCount };

  // The caller gets the rows and the size the grid's CSS variables need.
  return layout;
}

export { boardGridLayout };
export type { BoardGridLayout };
