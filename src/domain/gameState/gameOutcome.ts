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

// TODO(composition): this module and its two readers below build the outcome
// sentences ("White wins"), which are player-facing labels; `@labels` exists
// for those. The classification (`gameOutcomeFromState`) can stay; the
// sentences are what would move.
/**
 * Where the game stands for the table's banner. Total: no state yet, or play
 * still open, is `ongoing`. Callers: `application/gameState/projections` for
 * a seat, `useBotVsBotTable` for a watch.
 */
function gameOutcomeFromState(state?: GameState): GameOutcome {
  // Before the first snapshot nothing has ended.
  if (state === undefined) {
    return { status: 'ongoing' };
  }

  // A recorded winner means the engine has applied the game's end; until
  // then the rules hold it as 'pending'.
  if (state.winner !== 'pending') {
    return { status: 'finished', winner: state.winner };
  }

  // The rules already know the game is lost (§11.1–§11.4) but the `gameOver`
  // effect has not landed, so the banner can name the winner a beat early.
  const pending = findGameOverWinner(state);
  if (pending !== undefined) {
    return { status: 'ending', winner: pending };
  }

  // Neither: the players still have cards to play.
  return { status: 'ongoing' };
}

/** Short title. Names the winning side. Ongoing has no title. */
function gameOutcomeHeadline(outcome: GameOutcome): string | undefined {
  // Nothing is announced while play continues.
  if (outcome.status === 'ongoing') {
    return undefined;
  }

  // Every game has a winner (§11.3), so the headline always names a side.
  const headline = `${playerSideLabel(outcome.winner)} wins`;
  return headline;
}

/** Supporting line. The same words for every viewer. */
function gameOutcomeDetail(outcome: GameOutcome): string | undefined {
  // Nothing is announced while play continues.
  if (outcome.status === 'ongoing') {
    return undefined;
  }
  const side = playerSideLabel(outcome.winner);

  // While the end is still being applied the player is told it is settling.
  if (outcome.status === 'ending') {
    const resolving = `${side} wins — resolving final result…`;
    return resolving;
  }

  // The game is over and recorded.
  const finished = `${side} wins this match.`;
  return finished;
}

export {
  type GameOutcome,
  gameOutcomeFromState,
  gameOutcomeHeadline,
  gameOutcomeDetail,
};
