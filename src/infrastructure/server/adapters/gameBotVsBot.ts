import type {
  GameBotVsBot,
  GameBotVsBotConnection,
  GameBotVsBotOutbound,
} from '@ports';
import { botVsBotInGameWsContract } from '@classicalmoser/prevail-contracts';
import { openTableSocket } from './openTableSocket';
import { refusedTableFault } from './refusedTableFault';
import { parseGameBotVsBotOutbound } from './parseGameBotVsBotOutbound';

/**
 * Browser WebSocket client for a bot-vs-bot watch: the table socket every
 * table opens, at the watch's path, read by the watch's contract, with Step
 * as its one send.
 * Auth uses the `access_token` query, as the seat does.
 */
// Implements the `GameBotVsBot` port over `openTableSocket`, for the
// `botVsBotInGameWsContract` route of `prevail-contracts`; the frames are read
// by `parseGameBotVsBotOutbound`. Faults are `openTableSocket`'s, as a seat's
// are, and a watch the server refuses reports `refused` as a seat does.
export function createGameBotVsBotAdapter(wsBaseUrl: string): GameBotVsBot {
  return {
    async connect({ gameId, getAccessToken }) {
      // The game id is escaped so it cannot add a path segment.
      const path = botVsBotInGameWsContract.path.replace(
        ':gameId',
        encodeURIComponent(gameId),
      );
      const socket = await openTableSocket<GameBotVsBotOutbound>({
        wsBaseUrl,
        path,
        getAccessToken,
        parse: parseGameBotVsBotOutbound,
        label: 'Bot-vs-bot',
        refusal: refusedTableFault,
      });
      // Step asks the server to play one bot choice; the server answers with
      // its events or a `stepRejected`.
      const connection: GameBotVsBotConnection = {
        ...socket.connection,
        step: () => socket.send('step', {}),
      };
      // The caller gets a live connection; its status is already `open`.
      return connection;
    },
  };
}
