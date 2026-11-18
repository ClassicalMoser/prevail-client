import { getRemainingCommandsForPlayer } from '@classicalmoser/prevail-rules/domain';
import type {
  Command,
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';

/**
 * Commands each seat has not yet issued, in the issue-commands phase (§4.3).
 * The rules phase stores them by turn order; the rules read each seat's. The
 * `Command` values are the rules objects; the table labels them later.
 *
 * Asked only in Phase 3: outside it the rules throw, since there is nothing
 * to ask. Read by `cardTableMemo`, which asks while the game is issuing.
 */
function remainingCommandsBySide(
  state: GameState,
): Record<PlayerSide, Command[]> {
  // The phase stores the lists by turn order, and the table is drawn by seat,
  // so each seat's is asked of the rules.
  const remaining: Record<PlayerSide, Command[]> = {
    white: [...getRemainingCommandsForPlayer(state, 'white')],
    black: [...getRemainingCommandsForPlayer(state, 'black')],
  };
  return remaining;
}

export { remainingCommandsBySide };
