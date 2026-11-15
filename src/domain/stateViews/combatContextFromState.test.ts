import {
  tempCommandCards,
  tempUnits,
} from '@classicalmoser/prevail-rules/sampleValues';
import {
  createEmptyGameState,
  createUnitInstance,
  updatePhaseState,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Board,
  Coordinate,
  GameState,
  UnitInstance,
} from '@classicalmoser/prevail-rules/domain';

import {
  combatContextFromState,
  engagementLabelAtCoordinate,
  formatCombatEngagementLine,
  formatCommitmentStatus,
} from './combatContextFromState';

// Both commitments are made visible (one card, one decline) so the test can
// check each status kind without playing out the melee.
function withRevealedCommitments(state: GameState): GameState {
  const phase = state.currentRoundState.currentPhaseState;
  if (phase === 'none' || phase.phase !== 'resolveMelee') {
    throw new Error('expected resolveMelee');
  }
  if (phase.currentMeleeResolutionState === 'pending') {
    throw new Error('expected melee state');
  }
  return updatePhaseState(state, {
    ...phase,
    currentMeleeResolutionState: {
      ...phase.currentMeleeResolutionState,
      firstPlayerCommitment: {
        commitmentType: 'completed',
        card: tempCommandCards[0],
      },
      secondPlayerCommitment: { commitmentType: 'declined' },
    },
  });
}

function requireCombatContext(
  state: GameState,
): NonNullable<ReturnType<typeof combatContextFromState>> {
  const context = combatContextFromState(state);
  if (context === undefined) {
    throw new Error('expected context');
  }
  return context;
}

const firstCoord = (board: Board): Coordinate => {
  const key = Object.keys(board.board)[0];
  if (key === undefined) {
    throw new Error('empty board');
  }
  return key as Coordinate;
};

// A melee needs an engaged pair in one space (§6.1.1); the first board space
// is enough because the view reads only the location, not the terrain.
const placeEngagedPair = (board: Board, coordinate: Coordinate): Board => {
  const whiteUnit: UnitInstance = createUnitInstance('white', tempUnits[1], 1);
  const blackUnit: UnitInstance = createUnitInstance('black', tempUnits[0], 1);
  const space = board.board[coordinate];
  if (space === undefined) {
    throw new Error(`missing space ${coordinate}`);
  }
  return {
    ...board,
    board: {
      ...board.board,
      [coordinate]: {
        ...space,
        unitPresence: {
          presenceType: 'engaged',
          primaryUnit: whiteUnit,
          primaryFacing: 'north',
          secondaryUnit: blackUnit,
        },
      },
    },
  };
};

// White holds initiative, so the first-player slot is white's: the mapping to
// colour is what the context view must undo.
const meleeState = (): GameState => {
  const base = createEmptyGameState('mini');
  const location = firstCoord(base.boardState);
  const board = placeEngagedPair(base.boardState, location);
  return updatePhaseState(
    { ...base, boardState: board, currentInitiative: 'white' },
    {
      phase: 'resolveMelee',
      step: 'resolveMelee',
      remainingEngagements: [location],
      currentMeleeResolutionState: {
        substepType: 'meleeResolution',
        location,
        firstPlayerAttackApplyState: 'pending',
        secondPlayerAttackApplyState: 'pending',
        firstPlayerCommitment: { commitmentType: 'pending' },
        secondPlayerCommitment: {
          commitmentType: 'completed',
          card: tempCommandCards[1],
        },
        completed: false,
      },
    },
  );
};

describe('combatContextFromState function', () => {
  it('returns undefined outside resolveMelee', () => {
    expect.hasAssertions();
    expect(
      combatContextFromState(createEmptyGameState('mini')),
    ).toBeUndefined();
    expect(combatContextFromState()).toBeUndefined();
  }, 1000);

  it('surfaces location, units, and commitment status during melee', () => {
    expect.hasAssertions();
    const context = combatContextFromState(meleeState());
    expect(context).toBeDefined();
    expect(context?.kind).toBe('melee');
    expect(context?.units).toHaveLength(2);
    expect(context?.whiteCommitment).toStrictEqual({ kind: 'pending' });
    expect(context?.blackCommitment).toStrictEqual({
      kind: 'completed',
      cardLabel: tempCommandCards[1].name,
    });
  }, 1000);

  it('labels completed revealed commitments by card name', () => {
    expect.hasAssertions();
    const context = combatContextFromState(
      withRevealedCommitments(meleeState()),
    );
    expect(context?.whiteCommitment).toStrictEqual({
      kind: 'completed',
      cardLabel: tempCommandCards[0].name,
    });
    expect(context?.blackCommitment).toStrictEqual({ kind: 'declined' });
  }, 1000);

  it('reads the first player slot as black when black holds initiative', () => {
    expect.hasAssertions();
    const context = combatContextFromState({
      ...withRevealedCommitments(meleeState()),
      currentInitiative: 'black',
    });

    expect(context?.blackCommitment).toStrictEqual({
      kind: 'completed',
      cardLabel: tempCommandCards[0].name,
    });
    expect(context?.whiteCommitment).toStrictEqual({ kind: 'declined' });
  }, 1000);
});

describe('engagementLabelAtCoordinate function', () => {
  it('falls back to Resolve coord when empty', () => {
    expect.hasAssertions();
    const board = createEmptyGameState('mini').boardState;
    const coord = firstCoord(board);
    expect(engagementLabelAtCoordinate(board, coord)).toBe(`Resolve ${coord}`);
  }, 1000);

  it('names engaged pair', () => {
    expect.hasAssertions();
    const base = createEmptyGameState('mini').boardState;
    const coord = firstCoord(base);
    const board = placeEngagedPair(base, coord);
    const label = engagementLabelAtCoordinate(board, coord);
    expect(label).toContain('vs');
    expect(label).toContain(coord);
  }, 1000);
});

describe('formatCombatEngagementLine and formatCommitmentStatus functions', () => {
  it('formats engagement and commitment lines', () => {
    expect.hasAssertions();
    const context = requireCombatContext(meleeState());
    expect(formatCombatEngagementLine(context)).toContain('vs');
    expect(formatCommitmentStatus({ kind: 'pending' })).toBe('Pending');
    expect(formatCommitmentStatus({ kind: 'declined' })).toBe('Declined');
    expect(
      formatCommitmentStatus({ kind: 'completed', cardLabel: 'Advance' }),
    ).toBe('Advance');
  }, 1000);
});
