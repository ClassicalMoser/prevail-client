import type { GameSeatStreamFault } from '@ports';

/** The part of a zod issue the fault text reads. */
interface SchemaIssue {
  /** Where in the payload the field failed. */
  path: PropertyKey[];
  /** Zod's message for it. */
  message: string;
}

/** How many validation issues the fault text lists before it elides the rest. */
const MAX_LISTED_ISSUES = 3;

/**
 * Which fields a schema rejected and why, as "path: message" for the first
 * few, so the cause is visible and not just the fact.
 */
// Callers: the `parse*Outbound` functions, for the reason in a `streamFault`.
function schemaIssuesDetail(issues: readonly SchemaIssue[]): string {
  // A few fields are enough to name the cause; the rest are counted.
  const listed = issues
    .slice(0, MAX_LISTED_ISSUES)
    .map((issue) => {
      const path = issue.path.map(String).join('.');
      return `${path === '' ? '(root)' : path}: ${issue.message}`;
    })
    .join('; ');
  const hidden = issues.length - MAX_LISTED_ISSUES;
  const more = hidden > 0 ? ` (+${hidden} more)` : '';
  const detail = `${listed}${more}`;

  // The caller gets the failing fields in one line, such as "state.round: ...".
  return detail;
}

/**
 * The stream fault for a frame this client cannot read.
 *
 * Nothing the player did caused it, so it is a server fault and not a
 * rejection, and it is never dropped: a dropped event would leave the table's
 * state quietly behind the server's. The reason names what arrived and why it
 * could not be read.
 *
 * @param what - What arrived, as a phrase: "a game state", "an event".
 * @param detail - Why it could not be read.
 * @returns A `streamFault` message carrying the reason.
 */
function unreadableFrameFault(
  what: string,
  detail: string,
): GameSeatStreamFault {
  // The message is kept whole: what arrived and why it could not be read, so
  // the player and a bug report both see the cause.
  const fault: GameSeatStreamFault = {
    type: 'streamFault',
    payload: {
      reason: `The server sent ${what} this client cannot read. ${detail}`,
    },
  };

  // The caller gets the message the table shows as a stream fault.
  return fault;
}

export { schemaIssuesDetail, unreadableFrameFault };
