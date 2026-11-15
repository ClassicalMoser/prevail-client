import { playerChoiceEventSchema } from '@classicalmoser/prevail-rules/domain';
import type { PlayerChoiceEvent } from '@classicalmoser/prevail-rules/domain';
import { cloneDraft } from '@utils';
import { formatPlayerChoiceZodIssues } from './formatPlayerChoiceZodIssues';

/**
 * Validate a choice against the wire schema before send. Returns the parsed
 * plain event, or an errorReason suitable for choiceRejected.
 */
export function preflightPlayerChoice(
  choice: PlayerChoiceEvent,
):
  | { ok: true; choice: PlayerChoiceEvent }
  | { ok: false; errorReason: string } {
  // The wire schema is what the server will apply to the event, so a choice
  // it would refuse is caught before it is sent.
  // TODO(composition): one more `cloneDraft` into the rules; see the TODO(composition) on `legalDestinationsForUnit`.
  const parsed = playerChoiceEventSchema.safeParse(cloneDraft(choice));
  if (!parsed.success) {
    // The player is told the event was invalid, and nothing is sent.
    return {
      ok: false,
      errorReason: `Invalid playerChoice (${formatPlayerChoiceZodIssues(parsed.error.issues)})`,
    };
  }
  // The submit goes out as the schema's plain copy of the event.
  return { ok: true, choice: parsed.data };
}
