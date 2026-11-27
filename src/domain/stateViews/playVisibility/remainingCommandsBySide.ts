import { getIssueCommandsPhaseState } from '@classicalmoser/prevail-rules/domain';
import type {
  Command,
  GameState,
  IssueCommandsPhaseStep,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';

// The steps on which each player's orders are already given (§4.3): the first
// player's once their issuing step is over, the second player's once theirs is.
const issuedOn: Record<'first' | 'second', readonly IssueCommandsPhaseStep[]> =
  {
    first: [
      'firstPlayerResolveCommands',
      'secondPlayerIssueCommands',
      'secondPlayerResolveCommands',
      'complete',
    ],
    second: ['secondPlayerResolveCommands', 'complete'],
  };

/**
 * The command each seat has yet to issue, in the issue-commands phase (§4.3).
 * A player spends the command on their card in play as one choice on their
 * issuing step, so a seat has that command left until its step is over, and
 * none after. The `Command` values are the rules objects; the table labels
 * them later.
 *
 * Asked only in Phase 3: outside it the rules throw, since there is nothing
 * to ask. Read by `cardTableMemo`, which asks while the game is issuing.
 */
function remainingCommandsBySide(
  state: GameState,
): Record<PlayerSide, Command[]> {
  const { step } = getIssueCommandsPhaseState(state);

  // The side with the initiative issues first (§4.3).
  const remainingFor = (side: PlayerSide): Command[] => {
    const turn = side === state.currentInitiative ? 'first' : 'second';
    const card = state.cardState[side].inPlay;

    // Orders already given leave nothing, and a side with no card in play has
    // no command to give.
    if (issuedOn[turn].includes(step) || card === null) {
      return [];
    }
    return [card.command];
  };
  const remaining: Record<PlayerSide, Command[]> = {
    white: remainingFor('white'),
    black: remainingFor('black'),
  };

  // Each seat's command still to issue, or none.
  return remaining;
}

export { remainingCommandsBySide };
