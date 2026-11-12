import type { GameSeatStreamFault } from '@ports';

/** The part of a zod issue the fault text reads. */
interface SchemaIssue {
  path: PropertyKey[];
  message: string;
}

/** How many validation issues the fault text lists before it elides the rest. */
const MAX_LISTED_ISSUES = 3;

/**
 * Which fields a schema rejected and why, as "path: message" for the first
 * few, so the cause is visible and not just the fact.
 */
function schemaIssuesDetail(issues: readonly SchemaIssue[]): string {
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
  const fault: GameSeatStreamFault = {
    type: 'streamFault',
    payload: {
      reason: `The server sent ${what} this client cannot read. ${detail}`,
    },
  };
  return fault;
}

export { schemaIssuesDetail, unreadableFrameFault };
