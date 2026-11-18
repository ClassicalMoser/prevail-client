import { createEmptyGameState } from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  PhaseState,
} from '@classicalmoser/prevail-rules/domain';
import { fightCoordinate } from './fightCoordinate';

/** An empty game at this phase state. */
function atPhase(phaseState: PhaseState): GameState {
  const state = createEmptyGameState('mini');
  return {
    ...state,
    currentRoundState: {
      ...state.currentRoundState,
      currentPhaseState: phaseState,
    },
  };
}

// The melee on E-5 is being fought; neither side has committed yet.
const fightingOnE5 = atPhase({
  phase: 'resolveMelee',
  step: 'resolveMelee',
  remainingEngagements: [],
  currentMeleeResolutionState: {
    substepType: 'meleeResolution',
    location: 'E-5',
    firstPlayerAttackApplyState: 'pending',
    secondPlayerAttackApplyState: 'pending',
    firstPlayerCommitment: { commitmentType: 'pending' },
    secondPlayerCommitment: { commitmentType: 'pending' },
    completed: false,
  },
});

describe('fightCoordinate function', () => {
  it('names the space of the melee being fought', () => {
    expect.hasAssertions();

    expect(fightCoordinate(fightingOnE5)).toBe('E-5');
  }, 1000);

  it('names no space while nothing is being fought', () => {
    expect.hasAssertions();

    expect(fightCoordinate(createEmptyGameState('mini'))).toBeUndefined();
  }, 1000);
});
