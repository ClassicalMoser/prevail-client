import { tempUnits } from '@classicalmoser/prevail-rules/sampleValues';
import {
  createEmptyGameState,
  createUnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  MovementResolutionState,
  PhaseState,
  RoutState,
} from '@classicalmoser/prevail-rules/domain';
import { phaseLabel, substepLabel } from './phaseLabel';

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

// White's unit on E-5 starting a move, nothing of it decided yet.
const moving: MovementResolutionState = {
  substepType: 'commandResolution',
  commandResolutionType: 'movement',
  movingUnit: {
    unit: createUnitInstance('white', tempUnits[0], 1),
    placement: { coordinate: 'E-5', facing: 'north' },
  },
  targetPlacement: 'pending',
  moveCommander: 'pending',
  commitment: { commitmentType: 'pending' },
  engagementState: 'pending',
  completed: false,
};

describe('phaseLabel function', () => {
  it('uses a dash when there is no game', () => {
    expect.hasAssertions();

    expect(phaseLabel()).toBe('—');
  }, 1000);

  it('calls the pre-phase Preparing', () => {
    expect.hasAssertions();

    expect(phaseLabel(createEmptyGameState('mini'))).toBe('Preparing');
  }, 1000);

  it('names a phase and its step in words', () => {
    expect.hasAssertions();
    const state = atPhase({ phase: 'playCards', step: 'chooseCards' });

    expect(phaseLabel(state)).toBe('Play cards · Choose cards');
  }, 1000);

  it('adds the substep in progress after the step', () => {
    expect.hasAssertions();
    const state = atPhase({
      phase: 'issueCommands',
      step: 'firstPlayerResolveCommands',
      remainingCommandsFirstPlayer: [],
      remainingUnitsFirstPlayer: [],
      remainingCommandsSecondPlayer: [],
      remainingUnitsSecondPlayer: [],
      currentCommandResolutionState: moving,
    });

    expect(phaseLabel(state)).toBe(
      'Issue commands · First player resolves · Movement',
    );
  }, 1000);
});

describe('substepLabel function', () => {
  it('names a rout in words', () => {
    expect.hasAssertions();
    const rout: RoutState = {
      substepType: 'rout',
      player: 'white',
      unitsToRout: [],
      numberToDiscard: 'pending',
      cardsChosen: false,
      completed: false,
    };

    expect(substepLabel(rout)).toBe('Rout');
  }, 1000);
});
