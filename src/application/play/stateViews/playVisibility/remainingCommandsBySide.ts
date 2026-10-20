import { getIssueCommandsPhaseState } from '@classicalmoser/prevail-rules/domain';
import type {
  Command,
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import { oppositeSide } from './oppositeSide';

/**
 * Commands each seat has not yet issued, during the issue-commands phase.
 * The rules phase stores them as first player and second player. This maps those
 * two lists onto `PlayerSide` using `currentInitiative` as first.
 * Undefined when no game is loaded, or the current phase is not issue-commands.
 * The `Command` values are the rules objects. The table labels them later.
 */
function remainingCommandsBySide(
  state: GameState | undefined,
): Partial<Record<PlayerSide, Command[]>> | undefined {
  if (state === undefined) {
    return undefined;
  }
  try {
    const phase = getIssueCommandsPhaseState(state);
    const first = state.currentInitiative;
    const second = oppositeSide(first);
    const remaining: Partial<Record<PlayerSide, Command[]>> = {
      [first]: [...phase.remainingCommandsFirstPlayer],
      [second]: [...phase.remainingCommandsSecondPlayer],
    };
    return remaining;
  } catch {
    // getIssueCommandsPhaseState throws outside the issueCommands phase.
    return undefined;
  }
}

export { remainingCommandsBySide };
