import type { PlayerChoiceEvent } from '@classicalmoser/prevail-rules/domain';
import { preflightPlayerChoice } from '@selection';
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
}

/**
 * Prefight + send a player choice. Keeps draft until accept/reject;
 * unlocks pending when the socket cannot send.
 */
function submitPlayerChoice(
  deps: SubmitPlayerChoiceDeps,
  choice: PlayerChoiceEvent,
): void {
  // One choice at a time: the server answers each before the seat sends the next.
  // TODO(wrong): this guard is defeated by `unlockDraft`, which clears `pending` on every board click before the click reaches `submit`. See the TODO(wrong) in `boardActions`.
  if (deps.submission.pending()) {
    return;
  }
  // A choice the wire schema would refuse is caught here, so the player sees
  // why and nothing is sent.
  const preflight = preflightPlayerChoice(choice);
  if (!preflight.ok) {
    console.error('Seat WS: local playerChoice schema failed', preflight);
    deps.submission.refused(choice, preflight.errorReason);
    return;
  }
  // No open socket: the player is told, and the draft is kept for Retry.
  const send = deps.sendChoice();
  if (send === undefined) {
    console.error('Seat WS: send while not connected');
    deps.submission.refused(
      preflight.choice,
      'Not connected — choice was not sent. Draft kept.',
    );
    return;
  }
  // The seat now waits for the server's answer, with the choice remembered for
  // Retry.
  deps.submission.sent(preflight.choice);
  const delivered = send(preflight.choice);
  // The socket refused the frame, so no answer is coming: release the wait and say so.
  if (!delivered) {
    deps.submission.refused(
      preflight.choice,
      'Socket not open — choice was not sent. Draft kept.',
    );
  }
}

export { type SubmitPlayerChoiceDeps, submitPlayerChoice };
