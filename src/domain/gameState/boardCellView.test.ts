import { tempUnits } from '@classicalmoser/prevail-rules/sampleValues';
import {
  addUnitToBoard,
  createEmptyStandardBoard,
  createUnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import type { Board, Coordinate } from '@classicalmoser/prevail-rules/domain';

import { projectBoardCells } from './boardCellView';

function firstCoordinate(board: Board): Coordinate {
  const key = Object.keys(board.board)[0];
  if (key === undefined) {
    throw new Error('empty board');
  }
  // Object.keys widens a board coordinate to string. The key came from that board.
  return key as Coordinate;
}

describe('projectBoardCells function', () => {
  it('names a unit by its side and type', () => {
    expect.hasAssertions();
    const empty = createEmptyStandardBoard();
    const coordinate = firstCoordinate(empty);
    // Any sample unit type and instance number will do: the case asserts that
    // the name is built from the unit's own side and type.
    const unit = createUnitInstance('white', tempUnits[0], 4);
    const board = addUnitToBoard(empty, {
      unit,
      placement: { coordinate, facing: 'north' },
    });
    const cells = projectBoardCells(board);
    const view = cells[coordinate]?.units[0];

    const spoken = coordinate.replaceAll('-', '');
    expect(view?.label).toBe(`White ${unit.unitType.name}`);
    expect(cells[coordinate]?.accessibleName).toBe(
      `${spoken}, White ${unit.unitType.name} facing north`,
    );
    expect(view?.template).toStrictEqual({ ink: 'white', nameLines: 'one' });
    expect(view?.imageUrl).toBe(unit.unitType.imageUrl);
    expect(view?.engaged).toBe(false);
  }, 1000);

  it('marks an engaged pair as two halves with opposite facings', () => {
    expect.hasAssertions();
    const empty = createEmptyStandardBoard();
    const coordinate = firstCoordinate(empty);
    // Two enemy units placed in one coordinate is an engaged space (§2.2.1).
    const white = createUnitInstance('white', tempUnits[0], 1);
    const black = createUnitInstance('black', tempUnits[1], 1);
    const withWhite = addUnitToBoard(empty, {
      unit: white,
      placement: { coordinate, facing: 'north' },
    });
    const board = addUnitToBoard(withWhite, {
      unit: black,
      placement: { coordinate, facing: 'south' },
    });
    const units = projectBoardCells(board)[coordinate]?.units;

    expect(units).toHaveLength(2);
    expect(units?.[0]?.engaged).toBe(true);
    expect(units?.[1]?.engaged).toBe(true);
    expect(units?.[0]?.facing).toBe('north');
    expect(units?.[1]?.facing).toBe('south');
  }, 1000);
});
