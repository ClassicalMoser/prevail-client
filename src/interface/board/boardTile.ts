import tile64 from '../../assets/singleTile-64.png';
import tile128 from '../../assets/singleTile-128.png';
import tile256 from '../../assets/singleTile-256.png';

/**
 * The board's ground tile, shrunk ahead of time. The source
 * (`singleTile.png`) is 1206 px; drawn straight into a 35–62 px square, the
 * browser shrinks it twenty times or more, each square at its own fraction of
 * a pixel, and the grain turns to stripes that change from column to column.
 * These copies were made from the source with `sips -Z`; the browser picks the
 * smallest one that covers a square on this screen.
 */
const boardTile = {
  /** The default copy, for a browser that ignores `srcset`. */
  src: tile128,
  /** Every copy, by its width. */
  srcset: `${tile64} 64w, ${tile128} 128w, ${tile256} 256w`,
  /**
   * About one square: the board's 18 columns across the window, or its 12
   * rows down it, whichever is smaller.
   */
  sizes: 'min(calc(100vw / 18), calc(100vh / 12))',
} as const;

export { boardTile };
