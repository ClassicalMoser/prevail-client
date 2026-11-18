import { tempUnits } from '@classicalmoser/prevail-rules/sampleValues';
import {
  boardCoordinateLabel,
  projectBoardCells,
  unitInstanceLabel,
} from '@gameState';
import {
  addUnitToBoard,
  createEmptyGameState,
  createUnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Board,
  Command,
  CommandSize,
  CommandType,
  Coordinate,
  GameState,
  IssueCommandEvent,
  UnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import { commandedUnitsFromState } from './commandedUnitsFromState';
import { markCommandedBoardCells } from './markCommandedBoardCells';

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

function issued(
  state: GameState,
  board: Board,
  events: IssueCommandEvent[],
): GameState {
  const next: GameState = {
    ...state,
    boardState: board,
    currentRoundState: {
      ...state.currentRoundState,
      events,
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

/** The mark follows the unit, not the whole cell. */
describe('markCommandedBoardCells function', () => {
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
    const next = issued(state, board, [
      {
        eventType: 'playerChoice',
        choiceType: 'issueCommand',
        player: 'white',
        order: {
          command: command('movement', 'units', 2),
          selection: { selectionType: 'units', units: [white] },
        },
      },
    ]);
    const cells = markCommandedBoardCells(
      projectBoardCells(next.boardState),
      next.boardState,
      commandedUnitsFromState(next),
    );
    const whiteCell = cells[whiteAt];
    const blackCell = cells[blackAt];

    expect({
      whiteCommanded: whiteCell?.units[0]?.commanded === true,
      blackCommanded: blackCell?.units[0]?.commanded === true,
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
    const next = issued(state, board, [
      {
        eventType: 'playerChoice',
        choiceType: 'issueCommand',
        player: 'black',
        order: {
          command: command('rangedAttack', 'units', 1),
          selection: { selectionType: 'units', units: [black] },
        },
      },
    ]);
    const cells = markCommandedBoardCells(
      projectBoardCells(next.boardState),
      next.boardState,
      commandedUnitsFromState(next),
    );
    const cell = cells[at];

    expect({
      whiteCommanded: cell?.units[0]?.commanded === true,
      blackCommanded: cell?.units[1]?.commanded === true,
      name: cell?.accessibleName,
    }).toStrictEqual({
      whiteCommanded: false,
      blackCommanded: true,
      name: `${boardCoordinateLabel(at)}, ${unitInstanceLabel(white)} facing north and ${unitInstanceLabel(black)} facing south, commanded to Ranged attack 1 unit`,
    });
  }, 1000);
});
