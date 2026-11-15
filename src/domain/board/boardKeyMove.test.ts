import { boardKeyMove } from './boardKeyMove';

// A board of three rows of four cells; row 0 is A, column 0 is 1.
const rows = [4, 4, 4];

describe('boardKeyMove function', () => {
  it('moves a canonical seat one cell the way the arrow points', () => {
    expect.hasAssertions();
    const from = { row: 1, col: 1 };

    expect(
      boardKeyMove('ArrowUp', false, from, rows, 'canonical'),
    ).toStrictEqual({ row: 0, col: 1 });
    expect(
      boardKeyMove('ArrowDown', false, from, rows, 'canonical'),
    ).toStrictEqual({ row: 2, col: 1 });
    expect(
      boardKeyMove('ArrowLeft', false, from, rows, 'canonical'),
    ).toStrictEqual({ row: 1, col: 0 });
    expect(
      boardKeyMove('ArrowRight', false, from, rows, 'canonical'),
    ).toStrictEqual({ row: 1, col: 2 });
  }, 1000);

  it('moves the turned seat the way the arrow points on its screen', () => {
    expect.hasAssertions();
    const from = { row: 1, col: 1 };

    // The board is upside down, so screen up is the canonical row below.
    expect(
      boardKeyMove('ArrowUp', false, from, rows, 'halfTurn'),
    ).toStrictEqual({ row: 2, col: 1 });
    expect(
      boardKeyMove('ArrowDown', false, from, rows, 'halfTurn'),
    ).toStrictEqual({ row: 0, col: 1 });
    expect(
      boardKeyMove('ArrowLeft', false, from, rows, 'halfTurn'),
    ).toStrictEqual({ row: 1, col: 2 });
    expect(
      boardKeyMove('ArrowRight', false, from, rows, 'halfTurn'),
    ).toStrictEqual({ row: 1, col: 0 });
  }, 1000);

  it('holds focus at the edge of the board', () => {
    expect.hasAssertions();
    const corner = { row: 0, col: 0 };

    expect(
      boardKeyMove('ArrowUp', false, corner, rows, 'canonical'),
    ).toStrictEqual(corner);
    expect(
      boardKeyMove('ArrowLeft', false, corner, rows, 'canonical'),
    ).toStrictEqual(corner);
    expect(
      boardKeyMove('ArrowDown', false, corner, rows, 'halfTurn'),
    ).toStrictEqual(corner);
  }, 1000);

  it('keeps a move inside a shorter row', () => {
    expect.hasAssertions();
    const from = { row: 0, col: 3 };

    expect(
      boardKeyMove('ArrowDown', false, from, [4, 2], 'canonical'),
    ).toStrictEqual({ row: 1, col: 1 });
  }, 1000);

  it('sends Home and End to the screen ends of the row', () => {
    expect.hasAssertions();
    const from = { row: 1, col: 2 };

    expect(boardKeyMove('Home', false, from, rows, 'canonical')).toStrictEqual({
      row: 1,
      col: 0,
    });
    expect(boardKeyMove('End', false, from, rows, 'canonical')).toStrictEqual({
      row: 1,
      col: 3,
    });
    expect(boardKeyMove('Home', false, from, rows, 'halfTurn')).toStrictEqual({
      row: 1,
      col: 3,
    });
    expect(boardKeyMove('End', false, from, rows, 'halfTurn')).toStrictEqual({
      row: 1,
      col: 0,
    });
  }, 1000);

  it('sends Ctrl+Home and Ctrl+End to the screen corners', () => {
    expect.hasAssertions();
    const from = { row: 1, col: 2 };

    expect(boardKeyMove('Home', true, from, rows, 'canonical')).toStrictEqual({
      row: 0,
      col: 0,
    });
    expect(boardKeyMove('End', true, from, rows, 'canonical')).toStrictEqual({
      row: 2,
      col: 3,
    });
    expect(boardKeyMove('Home', true, from, rows, 'halfTurn')).toStrictEqual({
      row: 2,
      col: 3,
    });
    expect(boardKeyMove('End', true, from, rows, 'halfTurn')).toStrictEqual({
      row: 0,
      col: 0,
    });
  }, 1000);

  it('leaves other keys to the browser', () => {
    expect.hasAssertions();

    expect(
      boardKeyMove('Tab', false, { row: 0, col: 0 }, rows, 'canonical'),
    ).toBeUndefined();
  }, 1000);
});
