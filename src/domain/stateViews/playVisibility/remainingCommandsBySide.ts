import { getOtherPlayer } from '@classicalmoser/prevail-rules/domain';
import type {
  Command,
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';

/**
 * Commands each seat has not yet issued, during the issue-commands phase.
 * The rules phase stores them as first player and second player. This maps those
 * two lists onto `PlayerSide` using `currentInitiative` as first.
 * Undefined when no game is loaded, or the current phase is not issue-commands.
 * The `Command` values are the rules objects. The table labels them later.
 * Absence is an answer here, not a fault: the table asks every render, in
 * every phase. Read by `cardTableMemo`.
 */
function remainingCommandsBySide(
  state: GameState | undefined,
): Partial<Record<PlayerSide, Command[]>> | undefined {
  // No game has arrived, so no command is owed by anyone.
  if (state === undefined) {
    return undefined;
  }

  // Only the issue-commands phase holds unissued commands; any other phase has none to show.
  // TODO(composition): the rules package has getIssueCommandsPhaseState but no find twin, so this reads the phase slot itself, as phaseSummaryFromState does. A findIssueCommandsPhaseState in the rules package would answer it.
  const phase = state.currentRoundState.currentPhaseState;
  if (phase === 'none' || phase.phase !== 'issueCommands') {
    // Outside Phase 3 (§4.3) there is nothing to show, and the table says so by absence.
    return undefined;
  }

  // The first player is the one with initiative (§4.1.5); the phase stores
  // the lists by turn order, and the table is drawn by seat.
  const first = state.currentInitiative;
  const second = getOtherPlayer(first);
  const remaining: Partial<Record<PlayerSide, Command[]>> = {
    [first]: [...phase.remainingCommandsFirstPlayer],
    [second]: [...phase.remainingCommandsSecondPlayer],
  };
  // The caller gets each seat's unissued commands, which the table shows and
  // the wait hint counts.
  return remaining;
}

export { remainingCommandsBySide };
