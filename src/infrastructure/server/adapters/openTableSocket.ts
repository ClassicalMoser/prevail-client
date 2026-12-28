import type { TableConnection, TableConnectionStatus } from '@ports';
import { waitForWebSocketOpen } from './waitForWebSocketOpen';

/**
 * The close code the game server sends when it refuses a table on purpose:
 * not this player's seat or watch, a bad game id, an unauthorised upgrade. It
 * is the WebSocket "policy violation" code, and the server sends it only for
 * these.
 */
const REFUSED_CLOSE_CODE = 1008;

/**
 * One open table socket: the connection every table offers, and the one way
 * to put a frame on the wire, which each port's adapter wraps in its own send.
 */
interface TableSocket<TOutbound> {
  /** What the table's play code holds: ask, subscribe, close. */
  connection: TableConnection<TOutbound>;
  /**
   * Sends one inbound frame. A send on a socket that is not open is logged and
   * answered `false`, not thrown, and the caller decides what that means.
   */
  send: (type: string, payload: unknown) => boolean;
}

/**
 * Browser WebSocket client for any table, a seat's or a watch's.
 * Auth uses `access_token` query (browsers cannot set Authorization on upgrade).
 */
// Hides a browser `WebSocket`: the upgrade URL, the token in the query, the
// frame text and the open and close events. Each port's adapter names the
// path and the parser for its contract's wire messages. Faults: no token
// throws on connect; a socket that fails to open rejects; an unreadable frame
// arrives as whatever the parser makes of it (a `streamFault`); a send while
// the socket is not open is logged and answers `false`. It does not reconnect:
// a closed socket reports `closed`, or `refused` when the server closed it on
// purpose, and the table's session decides. Opened by `createGameSeatAdapter`
// and `createGameBotVsBotAdapter`.
async function openTableSocket<TOutbound>(args: {
  /** The server's socket base URL, with or without a trailing slash. */
  wsBaseUrl: string;
  /** The table's socket path, its game id already escaped into it. */
  path: string;
  /** A fresh token; the upgrade cannot happen without one. */
  getAccessToken: () => Promise<string | undefined>;
  /** Reads one frame's text by the table's contract. */
  parse: (raw: string) => TOutbound;
  /** The table's name in a log line: "Seat", "Bot-vs-bot". */
  label: string;
  /**
   * The frame that carries the server's reason for refusing the table, so the
   * player reads why ("Game not found", "Seat not assigned to this player")
   * and not only that it was refused.
   */
  refusal: (reason: string) => TOutbound;
}): Promise<TableSocket<TOutbound>> {
  // A socket cannot carry an Authorization header, so the token goes in the
  // URL; without one the table cannot be joined at all.
  const token = await args.getAccessToken();
  if (token === undefined || token === '') {
    throw new Error(`Missing access token for ${args.label} WebSocket.`);
  }
  const base = args.wsBaseUrl.replace(/\/$/u, '');
  const url = `${base}${args.path}?access_token=${encodeURIComponent(token)}`;

  // Who is listening for messages, and who for the connection's status.
  const listeners = new Set<(message: TOutbound) => void>();
  const statusListeners = new Set<(status: TableConnectionStatus) => void>();
  const pendingMessages: TOutbound[] = [];
  let status: TableConnectionStatus = 'connecting';

  // The one place status changes, so every subscriber hears of it.
  const setStatus = (next: TableConnectionStatus): void => {
    status = next;
    for (const listener of statusListeners) {
      listener(next);
    }
  };

  // Deliver a message to the table, or hold it until someone subscribes, so
  // the opening snapshot is not lost.
  const dispatch = (message: TOutbound): void => {
    if (listeners.size === 0) {
      pendingMessages.push(message);
      return;
    }
    for (const listener of listeners) {
      listener(message);
    }
  };

  const socket = new WebSocket(url);

  const send = (type: string, payload: unknown): boolean => {
    // A send on a closed socket is not thrown: it is logged and answered
    // `false`, and the caller decides what that means for the player.
    if (socket.readyState !== WebSocket.OPEN) {
      console.error(`${args.label} WS: ${type} while not open`, status);
      return false;
    }
    socket.send(JSON.stringify({ type, payload }));

    // The caller is told the frame left.
    return true;
  };

  const connection: TableConnection<TOutbound> = {
    // Asks the server for the whole state, for a table that has fallen behind.
    requestGameRecord: () => send('requestGameRecord', {}),
    // The table is left; the server hears the socket close.
    close: () => {
      socket.close();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      // Messages that arrived before anyone listened are handed over first.
      for (const message of pendingMessages.splice(0)) {
        listener(message);
      }
      // The caller gets the way to stop listening.
      return () => {
        listeners.delete(listener);
      };
    },
    subscribeStatus: (listener) => {
      // A new subscriber is told the current status at once, then each
      // change.
      statusListeners.add(listener);
      listener(status);
      // The caller gets the way to stop listening.
      return () => {
        statusListeners.delete(listener);
      };
    },
  };

  // Every frame is read by the contract's schemas, through the table's parser.
  socket.addEventListener('message', (event) => {
    const raw =
      typeof event.data === 'string' ? event.data : String(event.data);
    dispatch(args.parse(raw));
  });

  // Resolves when the socket is open; rejects, so the open rejects, if it
  // closes or errors first.
  await waitForWebSocketOpen(socket, setStatus);

  // After opening, a close or an error is shown to the table as its status.
  // The server refuses a table after the socket opens, so a refusal arrives
  // as a close with its code.
  socket.addEventListener('close', (event) => {
    const refused = event.code === REFUSED_CLOSE_CODE;
    // The server says why it refused in the close reason. It goes to the
    // table before the status does, while the table still listens: a refused
    // table lets its socket go and would not hear it afterwards.
    if (refused && event.reason !== '') {
      dispatch(args.refusal(event.reason));
    }
    setStatus(refused ? 'refused' : 'closed');
  });
  socket.addEventListener('error', () => {
    if (status === 'open') {
      setStatus('error');
    }
  });

  // The caller gets a live socket; its status is already `open`.
  return { connection, send };
}

export { type TableSocket, openTableSocket };
