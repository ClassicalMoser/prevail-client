import { tempUnits } from '@classicalmoser/prevail-rules/sampleValues';
import {
  createEmptyGameState,
  createUnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  GameState,
  LegalPlayerChoiceOptions,
  MoveResult,
  UnitWithPlacement,
} from '@classicalmoser/prevail-rules/domain';

import { emptyHighlightDraft } from '@selection/core/highlightDraft';
import { applyChooseMovingUnitHighlights } from './applyChooseMovingUnitHighlights';
import { applyMoveUnitHighlights } from './applyMoveUnitHighlights';
import { commanderWithMovingUnit } from './commanderWithMovingUnit';
import { handleChooseMovingUnitCellClick } from './handleChooseMovingUnitCellClick';
import { handleMoveUnitFacingClick } from './handleMoveUnitFacingClick';
import { toggleBringCommander } from './toggleBringCommander';

const blackEquites = (coordinate: Coordinate): UnitWithPlacement => ({
  unit: createUnitInstance('black', tempUnits[0], 1),
  placement: { coordinate, facing: 'north' },
});

// One unit on one cell stands in for the whole army: each case reads only
// whether a cell holds an ordered unit.
const origin: Coordinate = 'E-5';
const unit = blackEquites(origin);

const chooseOptions: Extract<
  LegalPlayerChoiceOptions,
  { choiceType: 'chooseMovingUnit' }
> = {
  choiceType: 'chooseMovingUnit',
  playerSource: 'black',
  moveUnits: { player: 'black', units: [unit] },
};

// Two paths reach E-4 facing north (a plain step, and a longer one that turns
// and turns back), and one turns on the spot. The cheaper of the first two must
// win (§5.1, §5.2).
const moves: MoveResult[] = [
  {
    placement: { coordinate: 'E-4', facing: 'north' },
    flexibilityUsed: 0,
    speedUsed: 1,
    path: ['step'],
  },
  {
    placement: { coordinate: 'E-4', facing: 'north' },
    flexibilityUsed: 2,
    speedUsed: 1,
    path: ['turnLeft', 'step', 'turnRight'],
  },
  {
    placement: { coordinate: origin, facing: 'northEast' },
    flexibilityUsed: 1,
    speedUsed: 0,
    path: ['turnRight'],
  },
];

const moveOptions: Extract<
  LegalPlayerChoiceOptions,
  { choiceType: 'moveUnit' }
> = {
  choiceType: 'moveUnit',
  playerSource: 'black',
  movingUnit: unit,
  moves,
};

describe('applyChooseMovingUnitHighlights and handleChooseMovingUnitCellClick functions', () => {
  it('marks every ordered unit that may move', () => {
    expect.hasAssertions();
    const draft = emptyHighlightDraft();
    applyChooseMovingUnitHighlights(draft, chooseOptions);

    expect(draft.cells[origin]).toBe('legal');
  }, 1000);

  it('names the clicked unit as the one to move', () => {
    expect.hasAssertions();
    const result = handleChooseMovingUnitCellClick({
      coordinate: origin,
      options: chooseOptions,
      selection: { kind: 'idle' },
    });

    expect(result.submit).toMatchObject({
      choiceType: 'chooseMovingUnit',
      player: 'black',
      unit: { placement: { coordinate: origin } },
    });
  }, 1000);

  it('ignores a click on a cell with no ordered unit', () => {
    expect.hasAssertions();
    const result = handleChooseMovingUnitCellClick({
      coordinate: 'A-1',
      options: chooseOptions,
      selection: { kind: 'idle' },
    });

    expect(result.submit).toBeUndefined();
  }, 1000);
});

describe('applyMoveUnitHighlights and handleMoveUnitFacingClick functions', () => {
  it('shows facing arrows on every ending without cell chrome', () => {
    expect.hasAssertions();
    const draft = emptyHighlightDraft();
    applyMoveUnitHighlights(draft, moveOptions);

    expect(draft.cells[origin]).toBe('selected');
    expect(draft.cells['E-4']).toBeUndefined();
    expect(draft.facingPickerFacings['E-4']).toStrictEqual(['north']);
    expect(draft.facingPickerFacings[origin]).toStrictEqual(['northEast']);
  }, 1000);

  it('submits the cheapest path that reaches the chosen facing', () => {
    expect.hasAssertions();
    const result = handleMoveUnitFacingClick({
      coordinate: 'E-4',
      facing: 'north',
      options: moveOptions,
      selection: { kind: 'moveUnit', bringCommander: false },
    });

    expect(result.submit).toStrictEqual({
      eventType: 'playerChoice',
      choiceType: 'moveUnit',
      player: 'black',
      path: ['step'],
      moveCommander: false,
    });
  }, 1000);

  it('submits nothing for a facing that is not an ending', () => {
    expect.hasAssertions();
    const result = handleMoveUnitFacingClick({
      coordinate: 'E-4',
      facing: 'south',
      options: moveOptions,
      selection: { kind: 'moveUnit', bringCommander: false },
    });

    expect(result.submit).toBeUndefined();
  }, 1000);
});

// The state is the engine's empty board with one commander set on a space,
// since the factory places none.
function withCommanderAt(state: GameState, coordinate: Coordinate): GameState {
  const space = state.boardState.board[coordinate];
  if (space === undefined) {
    throw new Error('missing space');
  }
  return {
    ...state,
    boardState: {
      ...state.boardState,
      board: {
        ...state.boardState.board,
        [coordinate]: { ...space, commanders: ['black'] },
      },
    },
  };
}

describe('handleMoveUnitFacingClick, toggleBringCommander and commanderWithMovingUnit functions', () => {
  it('rides along only when the player chose to bring it', () => {
    expect.hasAssertions();
    const result = handleMoveUnitFacingClick({
      coordinate: 'E-4',
      facing: 'north',
      options: moveOptions,
      selection: { kind: 'moveUnit', bringCommander: true },
    });

    expect(result.submit).toMatchObject({ moveCommander: true });
  }, 1000);

  it('flips the choice each time it is toggled', () => {
    expect.hasAssertions();
    const once = toggleBringCommander({
      kind: 'moveUnit',
      bringCommander: false,
    });
    const twice = toggleBringCommander(once);

    expect(once).toStrictEqual({ kind: 'moveUnit', bringCommander: true });
    expect(twice).toStrictEqual({ kind: 'moveUnit', bringCommander: false });
  }, 1000);

  it('leaves a selection that is not a move alone', () => {
    expect.hasAssertions();
    const idle = toggleBringCommander({ kind: 'idle' });

    expect(idle).toStrictEqual({ kind: 'idle' });
  }, 1000);

  it('offers the choice only when the commander stands in the unit space', () => {
    expect.hasAssertions();
    // A mini board suffices: only the moving unit's own space is read.
    const empty = createEmptyGameState('mini');
    const withCommander = withCommanderAt(empty, origin);

    expect(commanderWithMovingUnit(moveOptions, withCommander)).toBe(true);
    expect(commanderWithMovingUnit(moveOptions, empty)).toBe(false);
    expect(commanderWithMovingUnit(chooseOptions, withCommander)).toBe(false);
  }, 1000);
});
