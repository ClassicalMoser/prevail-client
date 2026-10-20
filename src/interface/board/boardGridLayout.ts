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

function coordinateRow(cellCoordinate: string): string {
  const row = parseCellCoordinate(cellCoordinate).row;
  return row;
}

function coordinateColumn(cellCoordinate: string): string {
  const column = parseCellCoordinate(cellCoordinate).column;
  return column;
}

/** Rows of coordinate keys, plus the counts the grid CSS variables use. */
interface BoardGridLayout {
  rows: string[][];
  rowCount: number;
  colCount: number;
}

/**
 * Canonical grid order: row letter, then column number.
 * An empty or missing board is zero rows. The component hides itself in that case.
 * This does not know about seat orientation. The frame rotates the whole grid later.
 */
function boardGridLayout(board: Board | undefined): BoardGridLayout {
  const boardMap = board?.board;
  if (!boardMap) {
    const empty: BoardGridLayout = { rows: [], rowCount: 0, colCount: 0 };
    return empty;
  }
  const cellCoordinates = Object.keys(boardMap);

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
  return layout;
}

export { boardGridLayout };
export type { BoardGridLayout };
