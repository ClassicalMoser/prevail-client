/** Format Zod issues for seat choiceRejected / local preflight. */
export function formatPlayerChoiceZodIssues(
  issues: readonly { path: PropertyKey[]; message: string }[],
): string {
  // Called by `preflightPlayerChoice`; the player is shown at most five issues,
  // each as its path and message.
  // A rejection note names the first few faults; a long list would bury them.
  return issues
    .slice(0, 5)
    .map((issue) => {
      // An issue at the top of the event has no path, so it is named by
      // '(root)'.
      const path = issue.path.length > 0 ? issue.path.join('.') : '(root)';
      return `${path}: ${issue.message}`;
    })
    .join('; ');
}
