import type { TableStreamFault } from '@ports';

/**
 * The stream fault for a table the server refused, in the server's own words.
 *
 * The server closes a refused socket with its reason ("Game not found", "Seat
 * not assigned to this player", "Unauthorized"). Without it the page can only
 * say the table was refused, and neither the player nor a bug report can tell
 * which refusal it was.
 *
 * @param reason - The close reason the server sent.
 * @returns A `streamFault` message carrying the reason.
 */
// Callers: `createGameSeatAdapter` and `createGameBotVsBotAdapter`, as the
// `refusal` they hand `openTableSocket`.
function refusedTableFault(reason: string): TableStreamFault {
  const fault: TableStreamFault = {
    type: 'streamFault',
    payload: { reason: `The server refused this table: ${reason}.` },
  };

  // The caller gets the message the table shows as a stream fault.
  return fault;
}

export { refusedTableFault };
