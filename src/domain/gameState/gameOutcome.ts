import { findGameOverWinner } from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import { playerSideLabel } from './playerSideLabel';

/**
 * Client-facing endgame readout from authoritative state.
 * - `ongoing` — play continues
 * - `ending` — loss conditions met; `gameOver` effect not applied yet
 * - `finished` — `GameState.winner` set
 *
 * Every ending names a winner: a game cannot be drawn (§11.3). Copy names
 * White or Black. A spectator and
 * both seats read the same sentence.
 */
type GameOutcome =
  | { status: 'ongoing' }
  | { status: 'ending'; winner: PlayerSide }
  | { status: 'finished'; winner: PlayerSide };

function gameOutcomeFromState(state?: GameState): GameOutcome {
  if (state === undefined) {
    return { status: 'ongoing' };
  }
  if (state.winner !== undefined) {
    return { status: 'finished', winner: state.winner };
  }
  const pending = findGameOverWinner(state);
  if (pending !== undefined) {
    return { status: 'ending', winner: pending };
  }
  return { status: 'ongoing' };
}

/** Short title. Names the winning side. Ongoing has no title. */
function gameOutcomeHeadline(outcome: GameOutcome): string | undefined {
  if (outcome.status === 'ongoing') {
    return undefined;
  }
  const headline = `${playerSideLabel(outcome.winner)} wins`;
  return headline;
}

/** Supporting line. The same words for every viewer. */
function gameOutcomeDetail(outcome: GameOutcome): string | undefined {
  if (outcome.status === 'ongoing') {
    return undefined;
  }
  const side = playerSideLabel(outcome.winner);
  if (outcome.status === 'ending') {
    const resolving = `${side} wins — resolving final result…`;
    return resolving;
  }
  const finished = `${side} wins this match.`;
  return finished;
}

export {
  type GameOutcome,
  gameOutcomeFromState,
  gameOutcomeHeadline,
  gameOutcomeDetail,
};
