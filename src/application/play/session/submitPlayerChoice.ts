import type { PlayerChoiceEvent } from '@classicalmoser/prevail-rules/domain';
import { preflightPlayerChoice } from '../selection';
import type { SeatSubmission } from './createSeatSubmission';

interface SubmitPlayerChoiceDeps {
  submission: Pick<SeatSubmission, 'pending' | 'sent' | 'refused'>;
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
  if (deps.submission.pending()) {
    return;
  }
  const preflight = preflightPlayerChoice(choice);
  if (!preflight.ok) {
    console.error('Seat WS: local playerChoice schema failed', preflight);
    deps.submission.refused(choice, preflight.errorReason);
    return;
  }
  const send = deps.sendChoice();
  if (send === undefined) {
    console.error('Seat WS: send while not connected');
    deps.submission.refused(
      preflight.choice,
      'Not connected — choice was not sent. Draft kept.',
    );
    return;
  }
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
