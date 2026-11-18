import { validatePlayerChoice } from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  PlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';

/**
 * Whether the rules would accept the choice the draft builds, as the server
 * will judge it. A Confirm button is enabled by this, so the client keeps no
 * second copy of what makes a choice legal. No event (a draft not yet ready
 * to send) is not accepted.
 */
// Called by `choiceGatesMemo` for each Confirm.
export function rulesAccept(
  event: PlayerChoiceEvent | undefined,
  state: GameState | undefined,
): boolean {
  // Nothing built, or no game to judge it in, is nothing to send.
  if (event === undefined || state === undefined) {
    return false;
  }

  // The rules' own check of the choice against the state.
  const verdict = validatePlayerChoice(event, state);
  return verdict.result;
}
