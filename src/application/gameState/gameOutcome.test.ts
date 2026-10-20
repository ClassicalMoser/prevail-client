import { createEmptyGameState } from '@classicalmoser/prevail-rules/domain';
import type { GameState } from '@classicalmoser/prevail-rules/domain';

import {
  gameOutcomeDetail,
  gameOutcomeFromState,
  gameOutcomeHeadline,
} from './gameOutcome';

function finishedByWhite(state: GameState): GameState {
  const finished: GameState = { ...state, winner: 'white' };
  return finished;
}

describe('game outcome labels', () => {
  it('reads a missing snapshot as ongoing', () => {
    expect.hasAssertions();
    const outcome = gameOutcomeFromState();

    expect(outcome).toStrictEqual({ status: 'ongoing' });
    expect(gameOutcomeHeadline(outcome)).toBeUndefined();
    expect(gameOutcomeDetail(outcome)).toBeUndefined();
  }, 1000);

  it('reads two empty hands as a draw that is still resolving', () => {
    expect.hasAssertions();
    const state = createEmptyGameState('standard');
    const outcome = gameOutcomeFromState(state);

    expect(outcome).toStrictEqual({ status: 'ending', winner: null });
    expect(gameOutcomeHeadline(outcome)).toBe('Draw');
    expect(gameOutcomeDetail(outcome)).toBe('Resolving a draw…');
  }, 1000);

  it('names the winning side the same way for every viewer', () => {
    expect.hasAssertions();
    const state = finishedByWhite(createEmptyGameState('standard'));
    const outcome = gameOutcomeFromState(state);

    expect(outcome).toStrictEqual({ status: 'finished', winner: 'white' });
    expect(gameOutcomeHeadline(outcome)).toBe('White wins');
    expect(gameOutcomeDetail(outcome)).toBe('White wins this match.');
  }, 1000);
});
