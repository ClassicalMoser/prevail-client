import { tableMeasure } from './tableMeasure';

// A standard board: 18 columns, 12 rows.
const standard = { columns: 18, rows: 12 };

describe('tableMeasure function', () => {
  it('gives the 1920 × 1080 seat the 62 px square its shares came from', () => {
    expect.hasAssertions();
    // The table is the window less the header and the status bar.
    const square = tableMeasure({ width: 1920, height: 992, ...standard });

    expect(Math.round(square)).toBe(62);
  }, 1000);

  it('is held by the width when the table is tall and narrow', () => {
    expect.hasAssertions();
    const square = tableMeasure({ width: 768, height: 936, ...standard });

    // 768 across 7.75 + 18 + 1.5 squares, and the cloth either side.
    expect(square).toBeCloseTo(768 / 27.55, 5);
  }, 1000);

  it('is held by the height when the table is wide and short', () => {
    expect.hasAssertions();
    const square = tableMeasure({ width: 1280, height: 632, ...standard });

    // 632 down 2.3 + 12 + 1.4 squares, and the cloth above and below.
    expect(square).toBeCloseTo(632 / 16, 5);
  }, 1000);

  it('is zero when the table has no room', () => {
    expect.hasAssertions();

    expect(tableMeasure({ width: 0, height: 500, ...standard })).toBe(0);
  }, 1000);
});
