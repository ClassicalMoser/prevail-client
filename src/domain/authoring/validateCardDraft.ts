import { draftValidationMessages } from './draftValidationMessages';

/** A rules schema, as far as a draft's validation needs it. */
interface DraftSchema<T> {
  safeParse: (value: unknown) =>
    | { success: true; data: T }
    | {
        success: false;
        error: { issues: readonly { path: PropertyKey[]; message: string }[] };
      };
}

type CardDraftValidationResult<T> =
  | { success: true; data: T }
  | { success: false; messages: string[] };

/** Validates a card draft against its rules schema before publish or preview. */
function validateCardDraft<T>(
  schema: DraftSchema<T>,
  draft: T,
): CardDraftValidationResult<T> {
  const result = schema.safeParse(draft);

  if (result.success) {
    return { success: true, data: result.data };
  }

  const messages = draftValidationMessages(result.error.issues);
  return { success: false, messages };
}

export { type CardDraftValidationResult, type DraftSchema, validateCardDraft };
