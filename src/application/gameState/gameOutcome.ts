import { getGameOverWinner } from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import { playerSideLabel } from './playerSideLabel';

/**
 * Client-facing endgame readout from authoritative state.
 * - `ongoing` — play continues
 * - `ending` — loss conditions met; `gameOver` effect not applied yet
 * - `finished` — `GameState.winner` set (`null` = draw)
 *
 * The winner is a `PlayerSide`. Copy names White or Black. A spectator and
 * both seats read the same sentence.
 */
type GameOutcome =
  | { status: 'ongoing' }
  | { status: 'ending'; winner: PlayerSide | null }
  | { status: 'finished'; winner: PlayerSide | null };

function gameOutcomeFromState(state?: GameState): GameOutcome {
  if (state === undefined) {
    return { status: 'ongoing' };
  }
  if (state.winner !== undefined) {
    return { status: 'finished', winner: state.winner };
  }
  const pending = getGameOverWinner(state);
  if (pending !== undefined) {
    return { status: 'ending', winner: pending };
  }
  return { status: 'ongoing' };
}

function outcomeWinner(
  outcome: Extract<GameOutcome, { status: 'ending' | 'finished' }>,
): PlayerSide | null {
  return outcome.winner;
}

/** Short title. Names the winning side, or draw. Ongoing has no title. */
function gameOutcomeHeadline(outcome: GameOutcome): string | undefined {
  if (outcome.status === 'ongoing') {
    return undefined;
  }
  const winner = outcomeWinner(outcome);
  if (winner === null) {
    return 'Draw';
  }
  const headline = `${playerSideLabel(winner)} wins`;
  return headline;
}

/** Supporting line. The same words for every viewer. */
function gameOutcomeDetail(outcome: GameOutcome): string | undefined {
  if (outcome.status === 'ongoing') {
    return undefined;
  }
  const winner = outcomeWinner(outcome);
  if (winner === null) {
    if (outcome.status === 'ending') {
      const resolvingDraw = 'Resolving a draw…';
      return resolvingDraw;
    }
    const draw = 'The match ends in a draw.';
    return draw;
  }
  const side = playerSideLabel(winner);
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
