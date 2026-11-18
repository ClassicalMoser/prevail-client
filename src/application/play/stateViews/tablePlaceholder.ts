import type { TableConnectionStatus } from '@ports';

/**
 * What the player reads in place of the table until a game is on it, at any
 * table: the server's own words when it sent something unreadable, that the
 * game is not available when the socket failed or shut first, or that it is
 * loading. Once a game is on the table there is none, whatever the socket
 * does next; the header says that. Read by the seat's session and the
 * bot-vs-bot watch.
 *
 * @param args.hasGame - A state has arrived
 * @param args.fault - The stream fault's sentence, if the server sent one
 * @param args.status - The socket's state
 * @returns The sentence to show, or undefined once a game is on the table
 */
function tablePlaceholder(args: {
  hasGame: boolean;
  fault: string | undefined;
  status: TableConnectionStatus;
}): string | undefined {
  // A game is on the table, so there is no placeholder.
  if (args.hasGame) {
    return undefined;
  }

  // The server sent something unreadable: its own words, so the player knows
  // why there is no board.
  if (args.fault !== undefined) {
    return args.fault;
  }

  // The socket failed, shut or was refused before a game arrived (a watch
  // refuses all but its creator, and a seat all but its player).
  if (
    args.status === 'error' ||
    args.status === 'closed' ||
    args.status === 'refused'
  ) {
    const unavailable = 'This game is not available.';
    return unavailable;
  }

  // Still connecting, so the player is told the game is coming.
  const loading = 'Loading game…';
  return loading;
}

export { tablePlaceholder };
