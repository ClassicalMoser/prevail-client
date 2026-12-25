import type {
  CreateBotVsBotGameBody,
  CreateRoomBody,
  CreateVsBotGameBody,
  JoinedRoom,
  JoinRoomBody,
  Room,
} from '@classicalmoser/prevail-contracts';

/**
 * Outbound port for game session HTTP commands.
 * Both creates return the new id. The page then continues on a socket: a seat
 * for vs-bot, the watch socket for bot-vs-bot.
 * A game between two players starts from a room: one player opens it and
 * waits at their seat's socket, the other joins it, and both then play at
 * their seats under the room's id.
 */
// Implemented by `createGamesAdapter` in `@infrastructure/server/adapters`;
// called by the new-game pages through application mutations. A rejected call
// throws a `RouteResponseError`.
export interface Games {
  /** Creates a human-vs-bot game. Returns the new game id. */
  createVsBot: (body: CreateVsBotGameBody) => Promise<string>;
  /** Creates a bot-vs-bot game. Returns the new game id. */
  createBotVsBot: (body: CreateBotVsBotGameBody) => Promise<string>;
  /**
   * Opens a room for a second player. Returns the room id, which the game
   * keeps, and the side the server gave the player.
   */
  createRoom: (body: CreateRoomBody) => Promise<JoinedRoom>;
  /** The rooms other players have open now, each waiting for an opponent. */
  openRooms: () => Promise<Room[]>;
  /** Joins a room with an army. Returns the game's id and the side joined. */
  joinRoom: (roomId: string, body: JoinRoomBody) => Promise<JoinedRoom>;
}
