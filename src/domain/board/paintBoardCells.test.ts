import {
  tempCommandCards,
  tempUnits,
} from '@classicalmoser/prevail-rules/sampleValues';
import { boardCoordinateLabel, unitInstanceLabel } from '@gameState';
import {
  addUnitToBoard,
  createEmptyGameState,
  createUnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import type {
  AuthoritativeGameState,
  Board,
  Command,
  CommandCard,
  CommandSize,
  CommandType,
  Coordinate,
  GameState,
  PlayerSide,
  UnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import { emptySelection } from '@selection';
import type { CellHighlight, PlayHighlights, SeatSelection } from '@selection';
import { paintBoardCells } from './paintBoardCells';

// The mini board is enough: only which unit stands on which cell matters, not the
// ground, so spaces are taken by position in the board's own key order.
function nthCoordinate(board: Board, index: number): Coordinate {
  const key = Object.keys(board.board)[index];
  if (key === undefined) {
    throw new Error('board is too small');
  }
  // Object.keys widens a board coordinate to string. The key came from that board.
  return key as Coordinate;
}

function command(
  type: CommandType,
  size: CommandSize,
  number: number,
): Command {
  const value: Command = {
    type,
    size,
    number,
    restrictions: {
      restrictionType: 'none',
      inspirationRangeRestriction: -1,
    },
    modifiers: [],
  };
  return value;
}

/**
 * The game with this board and these units commanded this round, each side
 * under a card in play carrying the command given.
 */
function withBoard(
  state: AuthoritativeGameState,
  board: Board,
  orders: { unit: UnitInstance; command: Command }[] = [],
): GameState {
  const [base] = tempCommandCards;
  const inPlay = (side: PlayerSide): CommandCard | null => {
    const order = orders.find(({ unit }) => unit.playerSide === side);
    return order === undefined ? null : { ...base, command: order.command };
  };
  const next: GameState = {
    ...state,
    boardState: board,
    currentRoundState: {
      ...state.currentRoundState,
      commandedUnits: orders.map(({ unit }) => unit),
    },
    cardState: {
      ...state.cardState,
      white: { ...state.cardState.white, inPlay: inPlay('white') },
      black: { ...state.cardState.black, inPlay: inPlay('black') },
    },
  };
  return next;
}

function place(
  board: Board,
  unit: UnitInstance,
  coordinate: Coordinate,
  facing: 'north' | 'south',
): Board {
  const next = addUnitToBoard(board, {
    unit,
    placement: { coordinate, facing },
  });
  return next;
}

// Only the fields a test varies are taken: one legal cell and one open facing
// picker. The facing list stays empty and no card is lit, since the projection
// reads them only when a picker is open on that cell.
function highlightsFor(args: {
  legal?: Coordinate;
  facingPicker?: Coordinate;
}): PlayHighlights {
  const cells: Partial<Record<string, CellHighlight>> = {};
  if (args.legal !== undefined) {
    cells[args.legal] = 'legal';
  }
  const facing = args.facingPicker;
  const facingPickerCells =
    facing === undefined
      ? new Set<Coordinate>()
      : new Set<Coordinate>([facing]);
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

describe('paintBoardCells function', () => {
  it('paints a committed unit as a chip and does not return the space', () => {
    expect.hasAssertions();
    const empty = createEmptyGameState('mini');
    const coordinate = nthCoordinate(empty.boardState, 0);
    const unit = createUnitInstance('white', tempUnits[0], 4);
    const board = place(empty.boardState, unit, coordinate, 'north');
    const cells = paintBoardCells({
      state: withBoard(empty, board),
      marks: {
        highlights: highlightsFor({ legal: coordinate }),
        selection: emptySelection(),
        previewCoordinates: new Set<Coordinate>(),
      },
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
    const empty = createEmptyGameState('mini');
    const coordinate = nthCoordinate(empty.boardState, 0);
    const unit = createUnitInstance('black', tempUnits[1], 2);
    const selection: SeatSelection = {
      kind: 'setup',
      selectedUnit: undefined,
      unitPlacements: [
        {
          unit,
          placement: { coordinate, facing: 'south' },
        },
      ],
      awaitingCommander: false,
      commanderCoordinate: undefined,
    };
    const cells = paintBoardCells({
      state: empty,
      marks: {
        highlights: highlightsFor({ facingPicker: coordinate }),
        selection,
        previewCoordinates: new Set<Coordinate>(),
      },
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
    const empty = createEmptyGameState('mini');
    const coordinate = nthCoordinate(empty.boardState, 0);
    const preview = new Set<Coordinate>([coordinate]);
    const cells = paintBoardCells({
      state: empty,
      marks: {
        highlights: highlightsFor({}),
        selection: emptySelection(),
        previewCoordinates: preview,
      },
    });
    const view = cells[coordinate];
    const spoken = spokenCoordinate(coordinate);

    expect(view?.highlight).toBe('preview');
    expect(view?.units).toStrictEqual([]);
    expect(view?.accessibleName).toBe(`${spoken}, in range`);
  }, 1000);

  it('paints a table where nobody chooses with no marks, naming the unit alone', () => {
    expect.hasAssertions();
    const empty = createEmptyGameState('mini');
    const coordinate = nthCoordinate(empty.boardState, 0);
    const unit = createUnitInstance('white', tempUnits[0], 4);
    const board = place(empty.boardState, unit, coordinate, 'north');
    const view = paintBoardCells({ state: withBoard(empty, board) })[
      coordinate
    ];

    expect(view).toMatchObject({
      highlight: 'none',
      facingPicker: false,
      enabledFacings: [],
      fighting: false,
      accessibleName: `${boardCoordinateLabel(coordinate)}, ${unitInstanceLabel(unit)} facing north`,
    });
  }, 1000);

  it('paints no cells before a game arrives', () => {
    expect.hasAssertions();

    expect(paintBoardCells({ state: undefined })).toStrictEqual({});
  }, 1000);

  // The mark follows the unit, not the whole cell.
  it('marks each side on its own cell and leaves an unordered unit unmarked', () => {
    expect.hasAssertions();

    const state = createEmptyGameState('mini');
    const whiteAt = nthCoordinate(state.boardState, 0);
    const blackAt = nthCoordinate(state.boardState, 1);
    const white = createUnitInstance('white', tempUnits[0], 1);
    const black = createUnitInstance('black', tempUnits[1], 1);
    const board = place(
      place(state.boardState, white, whiteAt, 'north'),
      black,
      blackAt,
      'north',
    );
    const next = withBoard(state, board, [
      { unit: white, command: command('movement', 'units', 2) },
    ]);
    const cells = paintBoardCells({ state: next });
    const whiteCell = cells[whiteAt];
    const blackCell = cells[blackAt];

    expect({
      whiteCommanded: whiteCell?.units[0]?.commanded,
      blackCommanded: blackCell?.units[0]?.commanded,
      whiteName: whiteCell?.accessibleName,
      blackName: blackCell?.accessibleName,
    }).toStrictEqual({
      whiteCommanded: true,
      blackCommanded: false,
      whiteName: `${boardCoordinateLabel(whiteAt)}, ${unitInstanceLabel(white)} facing north, commanded to Move 2 units`,
      blackName: `${boardCoordinateLabel(blackAt)}, ${unitInstanceLabel(black)} facing north`,
    });
  }, 1000);

  it('marks only the ordered half of an engaged pair', () => {
    expect.hasAssertions();

    const state = createEmptyGameState('mini');
    const at = nthCoordinate(state.boardState, 0);
    const white = createUnitInstance('white', tempUnits[0], 1);
    const black = createUnitInstance('black', tempUnits[1], 1);
    const board = place(
      place(state.boardState, white, at, 'north'),
      black,
      at,
      'south',
    );
    const next = withBoard(state, board, [
      { unit: black, command: command('rangedAttack', 'units', 1) },
    ]);
    const cell = paintBoardCells({ state: next })[at];

    expect({
      whiteCommanded: cell?.units[0]?.commanded,
      blackCommanded: cell?.units[1]?.commanded,
      name: cell?.accessibleName,
    }).toStrictEqual({
      whiteCommanded: false,
      blackCommanded: true,
      name: `${boardCoordinateLabel(at)}, ${unitInstanceLabel(white)} facing north and ${unitInstanceLabel(black)} facing south, commanded to Ranged attack 1 unit`,
    });
  }, 1000);

  it('marks only the space of the melee being fought', () => {
    expect.hasAssertions();
    const state = createEmptyGameState('mini');
    const fought = nthCoordinate(state.boardState, 0);
    const quiet = nthCoordinate(state.boardState, 1);
    const fighting: GameState = {
      ...state,
      currentRoundState: {
        ...state.currentRoundState,
        currentPhaseState: {
          phase: 'resolveMelee',
          step: 'resolveMelee',
          remainingEngagements: [],
          currentMeleeResolutionState: {
            substepType: 'meleeResolution',
            location: fought,
            firstPlayerAttackApplyState: 'pending',
            secondPlayerAttackApplyState: 'pending',
            firstPlayerCommitment: { commitmentType: 'pending' },
            secondPlayerCommitment: { commitmentType: 'pending' },
            completed: false,
          },
        },
      },
    };
    const cells = paintBoardCells({ state: fighting });

    expect({
      fought: cells[fought]?.fighting,
      quiet: cells[quiet]?.fighting,
    }).toStrictEqual({ fought: true, quiet: false });
  }, 1000);
});
