import type {
  GameBotVsBot,
  GameBotVsBotConnection,
  GameBotVsBotOutbound,
  GameSeatConnectionStatus,
} from '@ports';
import { botVsBotInGameWsContract } from '@classicalmoser/prevail-contracts';
import { parseGameBotVsBotOutbound } from './parseGameBotVsBotOutbound';
import { waitForWebSocketOpen } from './waitForWebSocketOpen';

/**
 * Browser WebSocket client for a bot-vs-bot watch.
 * Auth uses the `access_token` query, as the seat does.
 */
// Implements the `GameBotVsBot` port. It hides a browser `WebSocket`, as the
// seat adapter does, for the `botVsBotInGameWsContract` route of
// `prevail-contracts`; the frames are read by `parseGameBotVsBotOutbound`.
// Faults: as `createGameSeatAdapter`: no token throws, a socket that fails to
// open rejects connect, an unreadable frame is a `streamFault`, a send while
// not open is logged and answers `false`.
// TODO(composition): shares about seventy lines with `createGameSeatAdapter`; see the mark there. It also types its status as `GameSeatConnectionStatus`, borrowed from the seat's port.
export function createGameBotVsBotAdapter(wsBaseUrl: string): GameBotVsBot {
  const base = wsBaseUrl.replace(/\/$/u, '');

  return {
    async connect({ gameId, getAccessToken }) {
      // A socket cannot carry an Authorization header, so the token goes in the
      // URL; without one the watch cannot be joined.
      const token = await getAccessToken();
      if (token === undefined || token === '') {
        throw new Error('Missing access token for bot-vs-bot WebSocket.');
      }
      // The contract names one path for the watch; the game id is escaped.
      const path = botVsBotInGameWsContract.path.replace(
        ':gameId',
        encodeURIComponent(gameId),
      );
      const url = `${base}${path}?access_token=${encodeURIComponent(token)}`;

      // Who is listening for messages, and who for the connection's status.
      const listeners = new Set<(message: GameBotVsBotOutbound) => void>();
      const statusListeners = new Set<
        (status: GameSeatConnectionStatus) => void
      >();
      /** The server may push before the page has subscribed. */
      const pendingMessages: GameBotVsBotOutbound[] = [];
      let status: GameSeatConnectionStatus = 'connecting';

      // The one place status changes, so every subscriber hears of it.
      const setStatus = (next: GameSeatConnectionStatus): void => {
        status = next;
        for (const listener of statusListeners) {
          listener(next);
        }
      };
      // Deliver a message, or hold it until someone subscribes, so the opening
      // snapshot is not lost.
      const dispatch = (message: GameBotVsBotOutbound): void => {
        if (listeners.size === 0) {
          pendingMessages.push(message);
          return;
        }
        for (const listener of listeners) {
          listener(message);
        }
      };

      const socket = new WebSocket(url);

      // Both client messages carry an empty payload. A send on a closed socket
      // is logged and answered `false`, not thrown.
      const send = (type: 'step' | 'requestGameSnapshot'): boolean => {
        if (socket.readyState !== WebSocket.OPEN) {
          console.error(`Bot-vs-bot WS: ${type} while not open`, status);
          return false;
        }
        socket.send(JSON.stringify({ type, payload: {} }));

        // The caller is told the message left.
        return true;
      };

      // What the watch page holds: step, ask, subscribe, close.
      const connection: GameBotVsBotConnection = {
        // Asks the server to play the next choice for the bots.
        step: () => send('step'),
        requestGameSnapshot: () => send('requestGameSnapshot'),
        // The watcher leaves; the server hears the socket close.
        close: () => {
          socket.close();
        },
        // Messages that arrived before anyone listened are handed over first.
        subscribe: (listener) => {
          listeners.add(listener);
          for (const message of pendingMessages.splice(0)) {
            listener(message);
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

      // Every frame is read by the contract's schemas; one that cannot be read
      // is dispatched as a `streamFault` message with its reason.
      socket.addEventListener('message', (event) => {
        const raw =
          typeof event.data === 'string' ? event.data : String(event.data);
        const message = parseGameBotVsBotOutbound(raw);
        dispatch(message);
      });

      // Resolves when the socket is open; rejects, so `connect` rejects, if it
      // closes or errors first.
      await waitForWebSocketOpen(socket, setStatus);

      // After opening, a close or an error is shown as the watch's status.
      // Nothing reconnects.
      socket.addEventListener('close', () => {
        setStatus('closed');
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
