import { createEmptyGameState } from '@classicalmoser/prevail-rules/domain';
import type { GameState } from '@classicalmoser/prevail-rules/domain';

import {
  gameOutcomeDetail,
  gameOutcomeFromState,
  gameOutcomeHeadline,
} from './gameOutcome';

// A spread of an empty state with a winner set is enough: `gameOutcomeFromState`
// reads only `winner` and the hands.
function finishedByWhite(state: GameState): GameState {
  const finished: GameState = { ...state, winner: 'white' };
  return finished;
}

describe('gameOutcomeFromState function', () => {
  it('reads a missing snapshot as ongoing', () => {
    expect.hasAssertions();
    const outcome = gameOutcomeFromState();

    expect(outcome).toStrictEqual({ status: 'ongoing' });
    expect(gameOutcomeHeadline(outcome)).toBeUndefined();
    expect(gameOutcomeDetail(outcome)).toBeUndefined();
  }, 1000);

  it('reads two empty hands as the initiative holder winning, still resolving', () => {
    expect.hasAssertions();
    // An empty game has no cards in either hand, which is §11.3's case: both
    // hands empty at once, so the initiative holder wins.
    const state = createEmptyGameState('standard');
    const outcome = gameOutcomeFromState(state);

    expect(outcome).toStrictEqual({
      status: 'ending',
      winner: state.currentInitiative,
    });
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
