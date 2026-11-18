import { createEmptyGameState } from '@classicalmoser/prevail-rules/domain';
import { boardGridLayout } from './boardGridLayout';

describe('boardGridLayout function', () => {
  it('lays a board out as the rules do, one row per letter in column order', () => {
    expect.hasAssertions();
    const { boardState } = createEmptyGameState('mini');
    const grid = boardGridLayout(boardState);

    expect([
      grid.rows.length,
      grid.rowCount,
      grid.rows[0]?.[0],
      grid.rows[0]?.[1],
      grid.rows.every((row) => row.length === grid.colCount),
    ]).toStrictEqual([grid.rowCount, grid.rows.length, 'A-1', 'A-2', true]);
  }, 1000);

  it('lays out nothing before a board exists', () => {
    expect.hasAssertions();

    expect(boardGridLayout(undefined)).toStrictEqual({
      rows: [],
      rowCount: 0,
      colCount: 0,
    });
  }, 1000);
});
