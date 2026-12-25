import type { TableConnectionStatus } from '@ports';

/**
 * What the player reads in place of the table until a game is on it, at any
 * table: the server's own words when it sent something unreadable, that the
 * game is not available when the socket failed or shut first, that the seat
 * is waiting for an opponent when it is in a room nobody has joined, or that
 * it is loading. Once a game is on the table there is none, whatever the socket
 * does next; the header says that. Read by the seat's session and the
 * bot-vs-bot watch.
 *
 * @param args.hasGame - A state has arrived
 * @param args.fault - The stream fault's sentence, if the server sent one
 * @param args.status - The socket's state
 * @param args.awaitingOpponent - The seat was opened on a room, which has no
 *   game until a second player joins; a watch never is
 * @returns The sentence to show, or undefined once a game is on the table
 */
function tablePlaceholder(args: {
  hasGame: boolean;
  fault: string | undefined;
  status: TableConnectionStatus;
  awaitingOpponent?: boolean;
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

  // Connected to a room with nobody else in it: the server sends nothing
  // until a second player joins, so the player is told what they wait for
  // and that leaving gives the room up.
  if (args.awaitingOpponent === true && args.status === 'open') {
    const waiting =
      'Waiting for an opponent to join. Stay on this page: the room closes soon after you leave it.';
    return waiting;
  }

  // Still connecting, so the player is told the game is coming.
  const loading = 'Loading game…';
  return loading;
}

export { tablePlaceholder };
