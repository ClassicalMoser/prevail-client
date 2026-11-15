/**
 * Player-facing draft validation lines from Zod issues.
 * Schema paths stay out of the copy — only the message reaches the editor.
 */
// TODO(composition): the parameter type asks for each issue's `path` but the
// function reads only `message`; it should take `{ message: string }` (DESIGN:
// the narrowest interface it uses). `DraftSchema` in `validateCardDraft` and
// `validateArmyDraft` repeat the same `{ path, message }` shape; a shared
// issue type would settle it. Callers: `validateCardDraft`, `validateArmyShape`.
function draftValidationMessages(
  issues: readonly { path: PropertyKey[]; message: string }[],
): string[] {
  // The author reads what is wrong, not where in the schema it was found.
  const messages = issues.map((issue) => issue.message);

  // The caller gets one line per problem, for the editor to list.
  return messages;
}

export { draftValidationMessages };
