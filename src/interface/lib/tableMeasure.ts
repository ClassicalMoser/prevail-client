/**
 * How much of the table each part takes, in board squares. Measured from the
 * seat at 1920 × 1080, where a square is 62 px: the rail of piles and cards in
 * play is 7.75 squares wide, the initiative coin's gutter 1.5, the far hand's
 * band 2.6 squares tall and the near hand's 1.4. The cloth spread under the
 * board and the coin, across the table, shows 0.15 of a square beyond them
 * all round; above the
 * board it is taken from the far hand's band, which drops to 2.3, so the
 * square at that seat is the same. Every part keeps these
 * shares at any size, so the table shrinks as a whole and not the board
 * alone.
 */
const tableShares = {
  /** The rail on the left: piles and cards in play. */
  rail: 7.75,
  /** The gutter on the right that holds the initiative coin. */
  gutter: 1.5,
  /** The band above the board: the far seat's hand. */
  farBand: 2.3,
  /** The band below the board: the near seat's hand. */
  nearBand: 1.4,
  /** The cloth under the board and the coin, beyond them on every side. */
  spread: 0.15,
} as const;

/** The space the table has, and the board it must hold. */
interface TableSpace {
  /** The table's width, in CSS pixels. */
  width: number;
  /** The table's height, in CSS pixels. */
  height: number;
  /** How many columns the board has. */
  columns: number;
  /** How many rows the board has. */
  rows: number;
}

/**
 * The size of one board square, in CSS pixels: the largest square for which
 * the board and every part around it, at its share, fit the table. Every
 * other size on the table is a multiple of it. Zero when there is no room.
 * Read by `PlayTableFrame`, which sets it as `--u`.
 */
function tableMeasure(space: TableSpace): number {
  const across =
    space.width /
    (tableShares.rail +
      space.columns +
      tableShares.gutter +
      2 * tableShares.spread);
  const down =
    space.height /
    (tableShares.farBand +
      space.rows +
      2 * tableShares.spread +
      tableShares.nearBand);
  const square = Math.max(0, Math.min(across, down));

  // The smaller of the two: whichever way the table runs out of room first.
  return square;
}

export { type TableSpace, tableMeasure, tableShares };
