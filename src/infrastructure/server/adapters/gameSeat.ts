import type {
  PlayerChoiceEvent,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import type {
  GameSeat,
  GameSeatConnection,
  GameSeatConnectionStatus,
  GameSeatOutbound,
} from '@ports';
import { waitForWebSocketOpen } from './waitForWebSocketOpen';
import {
  contractForSide,
  parseGameSeatOutbound,
} from './parseGameSeatOutbound';

// The socket path for a seat in a game. The contract names a path for each
// side (`contractForSide`), so the same function serves white and black.
/**
 * The close code the game server sends when it refuses a seat on purpose: not
 * this player's seat, a bad game id, an unauthorised upgrade. It is the
 * WebSocket "policy violation" code, and the server sends it only for these.
 */
const REFUSED_CLOSE_CODE = 1008;

const seatPath = (side: PlayerSide, gameId: string): string => {
  const contract = contractForSide(side);
  // The game id is escaped so it cannot add a path segment.
  const path = contract.path.replace(':gameId', encodeURIComponent(gameId));

  // The caller gets the path the server's seat socket listens on.
  return path;
};

/**
 * Browser WebSocket seat client.
 * Auth uses `access_token` query (browsers cannot set Authorization on upgrade).
 */
// Implements the `GameSeat` port. It hides a browser `WebSocket`: the upgrade
// URL, the token in the query, the frame text and the open and close events.
// The wire messages are the seat's in `prevail-contracts`, read by
// `parseGameSeatOutbound`. Faults: no token throws on connect; a socket that
// fails to open rejects connect; an unreadable frame arrives as a `streamFault`
// message; a send while the socket is not open is logged and answers `false`.
// The adapter does not reconnect: a closed socket reports `closed`, or
// `refused` when the server closed it on purpose, and the session decides.
// TODO(composition): about seventy lines of this and `createGameBotVsBotAdapter` are the same: the two listener sets, the pending buffer, the status, the dispatch, the `message`, `close` and `error` listeners. Compared: they differ in the path, the message parser and the send functions. The bot adapter also borrows `GameSeatConnectionStatus` from the seat's port. One shared socket connection would settle both.
export function createGameSeatAdapter(wsBaseUrl: string): GameSeat {
  const base = wsBaseUrl.replace(/\/$/u, '');

  return {
    async connect({ gameId, side, getAccessToken }) {
      // A socket cannot carry an Authorization header, so the token goes in the
      // URL; without one the seat cannot be joined at all.
      const token = await getAccessToken();
      if (token === undefined || token === '') {
        throw new Error('Missing access token for seat WebSocket.');
      }

      const url = `${base}${seatPath(side, gameId)}?access_token=${encodeURIComponent(token)}`;

      // Who is listening for messages, and who for the connection's status.
      const listeners = new Set<(message: GameSeatOutbound) => void>();
      const statusListeners = new Set<
        (status: GameSeatConnectionStatus) => void
      >();
      /** Server may push a snapshot on open before the app has subscribed. */
      const pendingMessages: GameSeatOutbound[] = [];
      let status: GameSeatConnectionStatus = 'connecting';

      // The one place status changes, so every subscriber hears of it.
      const setStatus = (next: GameSeatConnectionStatus): void => {
        status = next;
        for (const listener of statusListeners) {
          listener(next);
        }
      };

      // Deliver a message to the seat, or hold it until someone subscribes, so
      // the opening snapshot is not lost.
      const dispatch = (message: GameSeatOutbound): void => {
        if (listeners.size === 0) {
          pendingMessages.push(message);
          return;
        }
        for (const listener of listeners) {
          listener(message);
        }
      };

      const socket = new WebSocket(url);

      // What the seat's play code holds: send, ask, subscribe, close.
      const connection: GameSeatConnection = {
        // The player's choice goes out as the seat contract's `playerChoice`
        // message. The server answers with events or a `choiceRejected`.
        sendChoice: (choice: PlayerChoiceEvent) => {
          // A send on a closed socket is not thrown: it is logged and answered
          // `false`, and the caller decides what that means for the player.
          if (socket.readyState !== WebSocket.OPEN) {
            console.error('Seat WS: send while not open', status);
            return false;
          }
          socket.send(
            JSON.stringify({ type: 'playerChoice', payload: choice }),
          );
          // The caller is told the choice left.
          return true;
        },
        // Asks the server for the whole state, as the seat contract's
        // `requestGameSnapshot`, for a seat that has fallen behind.
        requestGameSnapshot: () => {
          if (socket.readyState !== WebSocket.OPEN) {
            console.error(
              'Seat WS: requestGameSnapshot while not open',
              status,
            );
            return false;
          }
          socket.send(
            JSON.stringify({ type: 'requestGameSnapshot', payload: {} }),
          );
          // The caller is told the request left.
          return true;
        },
        // The seat leaves the table; the server hears the socket close.
        close: () => {
          socket.close();
        },
        // Messages that arrived before anyone listened are handed over first.
        subscribe: (listener) => {
          listeners.add(listener);
          if (pendingMessages.length > 0) {
            const queued = pendingMessages.splice(0);
            for (const message of queued) {
              listener(message);
            }
          }
          // The caller gets the way to stop listening.
          return () => {
            listeners.delete(listener);
          };
        },
        // A new subscriber is told the current status at once, then each
        // change.
        subscribeStatus: (listener) => {
          statusListeners.add(listener);
          listener(status);
          // The caller gets the way to stop listening.
          return () => {
            statusListeners.delete(listener);
          };
        },
      };

      // Every frame is read by the contract's schemas. A frame that cannot be
      // read is dispatched as a `streamFault` message with its reason, never
      // dropped. See `parseGameSeatOutbound` for the one exception.
      socket.addEventListener('message', (event) => {
        const raw =
          typeof event.data === 'string' ? event.data : String(event.data);
        const message = parseGameSeatOutbound(side, raw);
        dispatch(message);
      });

      // Resolves when the socket is open; rejects, so `connect` rejects, if it
      // closes or errors first.
      await waitForWebSocketOpen(socket, setStatus);

      // After opening, a close or an error is shown to the seat as its status.
      // The server refuses a seat after the socket opens, so a refusal arrives
      // as a close with its code.
      socket.addEventListener('close', (event) => {
        setStatus(event.code === REFUSED_CLOSE_CODE ? 'refused' : 'closed');
      });
      socket.addEventListener('error', () => {
        if (status === 'open') {
          setStatus('error');
        }
      });

      // The caller gets a live connection; its status is already `open`.
      return connection;
    },
  };
}
