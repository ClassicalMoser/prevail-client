import { validatePlayerChoice } from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  PlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import type { SeatSubmission } from './createSeatSubmission';

/**
 * What a choice needs to be sent: the in-flight transitions and the socket's
 * send. `useSeatPlaySession` builds it.
 */
interface SubmitPlayerChoiceDeps {
  /**
   * Whether a choice is in flight, and the transitions that record a send or a
   * refusal.
   */
  submission: Pick<SeatSubmission, 'pending' | 'sent' | 'refused'>;
  /** The socket's send, read when needed; `undefined` while not connected. */
  sendChoice: () => ((choice: PlayerChoiceEvent) => boolean) | undefined;
  /** The game the choice is judged against, as the server will judge it. */
  gameState: () => GameState | undefined;
}

/**
 * Check a player choice with the rules, then send it. Keeps the draft until
 * the server accepts or rejects; unlocks pending when the socket cannot send.
 */
function submitPlayerChoice(
  deps: SubmitPlayerChoiceDeps,
  choice: PlayerChoiceEvent,
): void {
  // One choice at a time: the server answers each before the seat sends the next.
  if (deps.submission.pending()) {
    return;
  }
  // A choice the rules refuse is caught here, so the player sees why and
  // nothing is sent. Without a game there is nothing to judge it against.
  const state = deps.gameState();
  if (state === undefined) {
    deps.submission.refused(choice, 'No game loaded — choice was not sent.');
    return;
  }
  const verdict = validatePlayerChoice(choice, state);
  if (!verdict.result) {
    console.error('Seat WS: the rules refused the choice locally', verdict);
    deps.submission.refused(choice, verdict.errorReason);
    return;
  }
  // No open socket: the player is told, and the draft is kept for Retry.
  const send = deps.sendChoice();
  if (send === undefined) {
    console.error('Seat WS: send while not connected');
    deps.submission.refused(
      choice,
      'Not connected — choice was not sent. Draft kept.',
    );
    return;
  }
  // The seat now waits for the server's answer, with the choice remembered for
  // Retry.
  deps.submission.sent(choice);
  const delivered = send(choice);
  // The socket refused the frame, so no answer is coming: release the wait and say so.
  if (!delivered) {
    deps.submission.refused(
      choice,
      'Socket not open — choice was not sent. Draft kept.',
    );
  }
}

export { type SubmitPlayerChoiceDeps, submitPlayerChoice };
