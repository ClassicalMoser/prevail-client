import { tempUnits } from '@classicalmoser/prevail-rules/sampleValues';
import {
  addUnitToBoard,
  createEmptyStandardBoard,
  createUnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import type { Board, Coordinate } from '@classicalmoser/prevail-rules/domain';
import { emptySelection } from '@selection';
import type { CellHighlight, PlayHighlights, SeatSelection } from '@selection';
import { projectPlayBoardCells } from './playBoardProjection';

function firstCoordinate(board: Board): Coordinate {
  const key = Object.keys(board.board)[0];
  if (key === undefined) {
    throw new Error('empty board');
  }
  // Object.keys widens a board coordinate to string. The key came from that board.
  return key as Coordinate;
}

// Only the fields a test varies are taken: one legal cell and one open facing
// picker. The facing list stays empty and no card is lit, since the projection
// reads them only when a picker is open on that cell.
function highlightsFor(args: {
  legal?: string;
  facingPicker?: string;
}): PlayHighlights {
  const cells: Partial<Record<string, CellHighlight>> = {};
  if (args.legal !== undefined) {
    cells[args.legal] = 'legal';
  }
  const facing = args.facingPicker;
  const facingPickerCells =
    facing === undefined ? new Set<string>() : new Set<string>([facing]);
  const highlights: PlayHighlights = {
    cells,
    facingPickerCells,
    facingPickerFacings: {},
    cardIds: {},
  };
  return highlights;
}

function spokenCoordinate(coordinate: string): string {
  const spoken = coordinate.replaceAll('-', '');
  return spoken;
}

describe('projectPlayBoardCells function', () => {
  it('paints a committed unit as a chip and does not return the space', () => {
    expect.hasAssertions();
    const empty = createEmptyStandardBoard();
    const coordinate = firstCoordinate(empty);
    const unit = createUnitInstance('white', tempUnits[0], 4);
    const board = addUnitToBoard(empty, {
      unit,
      placement: { coordinate, facing: 'north' },
    });
    const cells = projectPlayBoardCells({
      board,
      highlights: highlightsFor({ legal: coordinate }),
      selection: emptySelection(),
    });
    const view = cells[coordinate];
    const chip = view?.units[0];
    const spoken = spokenCoordinate(coordinate);
    const label = `White ${unit.unitType.name}`;

    expect(chip).toMatchObject({
      pending: false,
      label,
      facing: 'north',
      template: { ink: 'white', nameLines: 'one' },
    });
    expect(view?.highlight).toBe('legal');
    expect(view?.accessibleName).toBe(
      `${spoken}, ${label} facing north, legal move`,
    );
    expect(view).not.toHaveProperty('space');
    expect(view).not.toHaveProperty('pendingPlacements');
  }, 1000);

  it('paints a staged setup placement as pending and selected', () => {
    expect.hasAssertions();
    const empty = createEmptyStandardBoard();
    const coordinate = firstCoordinate(empty);
    const unit = createUnitInstance('black', tempUnits[1], 2);
    const selection: SeatSelection = {
      kind: 'setup',
      selectedUnit: undefined,
      placements: [
        {
          unit,
          placement: { coordinate, facing: 'south' },
        },
      ],
      awaitingCommander: false,
      commanderCoordinate: undefined,
    };
    const cells = projectPlayBoardCells({
      board: empty,
      highlights: highlightsFor({ facingPicker: coordinate }),
      selection,
    });
    const view = cells[coordinate];
    const chip = view?.units[0];
    const label = `Black ${unit.unitType.name}`;

    expect(view?.units).toHaveLength(1);
    expect(chip).toMatchObject({
      pending: true,
      label,
      unit: { playerSide: 'black' },
    });
    expect(view?.highlight).toBe('selected');
    expect(view?.facingPicker).toBe(false);
    expect(view?.commanders).toStrictEqual([]);
  }, 1000);

  it('marks an idle hovered destination as in range', () => {
    expect.hasAssertions();
    const empty = createEmptyStandardBoard();
    const coordinate = firstCoordinate(empty);
    const preview = new Set<string>([coordinate]);
    const cells = projectPlayBoardCells({
      board: empty,
      highlights: highlightsFor({}),
      selection: emptySelection(),
      previewCoordinates: preview,
    });
    const view = cells[coordinate];
    const spoken = spokenCoordinate(coordinate);

    expect(view?.highlight).toBe('preview');
    expect(view?.units).toStrictEqual([]);
    expect(view?.accessibleName).toBe(`${spoken}, in range`);
  }, 1000);
});
