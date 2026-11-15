import { draftValidationMessages } from './draftValidationMessages';

/** A rules schema, as far as a draft's validation needs it. */
interface DraftSchema<T> {
  /** Parses a draft without throwing; issues carry the message the author reads. */
  safeParse: (value: unknown) =>
    | { success: true; data: T }
    | {
        success: false;
        error: { issues: readonly { path: PropertyKey[]; message: string }[] };
      };
}

/**
 * The verdict on a draft: the card as the schema parsed it, or the messages to
 * show. Written by `validateCardDraft`, read by `useCardEditor`, which saves
 * `data` or lists `messages`.
 */
type CardDraftValidationResult<T> =
  | { success: true; data: T }
  | { success: false; messages: string[] };

/** Validates a card draft against its rules schema before publish or preview. */
// Does not throw: a draft the schema refuses is an ordinary answer. The rules
// package decides what is valid; this only turns its refusal into words.
// Callers: `useCardEditor`, before a save and before a preview.
function validateCardDraft<T>(
  schema: DraftSchema<T>,
  draft: T,
): CardDraftValidationResult<T> {
  // The rules' own schema is asked, so the editor never judges a card itself.
  const result = schema.safeParse(draft);

  // A valid draft goes on as the schema parsed it, not as the author typed it.
  if (result.success) {
    return { success: true, data: result.data };
  }

  // An invalid draft goes back to the author as lines to fix.
  const messages = draftValidationMessages(result.error.issues);
  return { success: false, messages };
}

export { type CardDraftValidationResult, type DraftSchema, validateCardDraft };
