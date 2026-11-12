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
export function createGameBotVsBotAdapter(wsBaseUrl: string): GameBotVsBot {
  const base = wsBaseUrl.replace(/\/$/u, '');

  return {
    async connect({ gameId, getAccessToken }) {
      const token = await getAccessToken();
      if (token === undefined || token === '') {
        throw new Error('Missing access token for bot-vs-bot WebSocket.');
      }
      const path = botVsBotInGameWsContract.path.replace(
        ':gameId',
        encodeURIComponent(gameId),
      );
      const url = `${base}${path}?access_token=${encodeURIComponent(token)}`;

      const listeners = new Set<(message: GameBotVsBotOutbound) => void>();
      const statusListeners = new Set<
        (status: GameSeatConnectionStatus) => void
      >();
      /** The server may push before the page has subscribed. */
      const pendingMessages: GameBotVsBotOutbound[] = [];
      let status: GameSeatConnectionStatus = 'connecting';

      const setStatus = (next: GameSeatConnectionStatus): void => {
        status = next;
        for (const listener of statusListeners) {
          listener(next);
        }
      };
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
      const send = (type: 'step' | 'requestGameSnapshot'): boolean => {
        if (socket.readyState !== WebSocket.OPEN) {
          console.error(`Bot-vs-bot WS: ${type} while not open`, status);
          return false;
        }
        socket.send(JSON.stringify({ type, payload: {} }));
        return true;
      };

      const connection: GameBotVsBotConnection = {
        step: () => send('step'),
        requestGameSnapshot: () => send('requestGameSnapshot'),
        close: () => {
          socket.close();
        },
        subscribe: (listener) => {
          listeners.add(listener);
          for (const message of pendingMessages.splice(0)) {
            listener(message);
          }
          return () => {
            listeners.delete(listener);
          };
        },
        subscribeStatus: (listener) => {
          statusListeners.add(listener);
          listener(status);
          return () => {
            statusListeners.delete(listener);
          };
        },
      };

      socket.addEventListener('message', (event) => {
        const raw =
          typeof event.data === 'string' ? event.data : String(event.data);
        const message = parseGameBotVsBotOutbound(raw);
        if (message !== undefined) {
          dispatch(message);
        }
      });

      await waitForWebSocketOpen(socket, setStatus);

      socket.addEventListener('close', () => {
        setStatus('closed');
      });
      socket.addEventListener('error', () => {
        if (status === 'open') {
          setStatus('error');
        }
      });
      return connection;
    },
  };
}
