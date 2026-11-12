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
  // Only the issue-commands phase holds unissued commands; any other phase has none to show.
  // TODO(composition): the rules package has getIssueCommandsPhaseState but no find twin, so this reads the phase slot itself, as phaseSummaryFromState does. A findIssueCommandsPhaseState in the rules package would answer it.
  const phase = state.currentRoundState.currentPhaseState;
  if (phase === 'none' || phase.phase !== 'issueCommands') {
    return undefined;
  }
  const first = state.currentInitiative;
  const second = oppositeSide(first);
  const remaining: Partial<Record<PlayerSide, Command[]>> = {
    [first]: [...phase.remainingCommandsFirstPlayer],
    [second]: [...phase.remainingCommandsSecondPlayer],
  };
  return remaining;
}

export { remainingCommandsBySide };
