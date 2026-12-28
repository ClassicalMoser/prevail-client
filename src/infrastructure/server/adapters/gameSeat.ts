import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import type { GameSeat, GameSeatConnection, GameSeatOutbound } from '@ports';
import { openTableSocket } from './openTableSocket';
import { refusedTableFault } from './refusedTableFault';
import {
  contractForSide,
  parseGameSeatOutbound,
} from './parseGameSeatOutbound';

// The socket path for a seat in a game. The contract names a path for each
// side (`contractForSide`), so the same function serves white and black.
const seatPath = (side: PlayerSide, gameId: string): string => {
  const contract = contractForSide(side);
  // The game id is escaped so it cannot add a path segment.
  const path = contract.path.replace(':gameId', encodeURIComponent(gameId));

  // The caller gets the path the server's seat socket listens on.
  return path;
};

/**
 * Browser WebSocket seat client: the table socket every table opens, at the
 * seat's path for its side, read by the seat's contract, with the player's
 * choice as its one send.
 */
// Implements the `GameSeat` port over `openTableSocket`, which hides the
// browser `WebSocket`. The wire messages are the seat's in
// `prevail-contracts`, read by `parseGameSeatOutbound`.
export function createGameSeatAdapter(wsBaseUrl: string): GameSeat {
  return {
    async connect({ gameId, side, getAccessToken }) {
      const socket = await openTableSocket<GameSeatOutbound>({
        wsBaseUrl,
        path: seatPath(side, gameId),
        getAccessToken,
        parse: (raw) => parseGameSeatOutbound(side, raw),
        label: 'Seat',
        refusal: refusedTableFault,
      });
      // The player's choice goes out as the seat contract's `playerChoice`
      // message. The server answers with events or a `choiceRejected`.
      const connection: GameSeatConnection = {
        ...socket.connection,
        sendChoice: (choice) => socket.send('playerChoice', choice),
      };
      // The caller gets a live connection; its status is already `open`.
      return connection;
    },
  };
}
