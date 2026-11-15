import type {
  CreateBotVsBotGameBody,
  CreateVsBotGameBody,
} from '@classicalmoser/prevail-contracts';

/**
 * Outbound port for game session HTTP commands.
 * Both creates return the new id. The page then continues on a socket: a seat
 * for vs-bot, the watch socket for bot-vs-bot.
 */
// Implemented by `createGamesAdapter` in `@infrastructure/server/adapters`;
// called by the new-game pages through application mutations. A rejected call
// throws a `RouteResponseError`.
export interface Games {
  /** Creates a human-vs-bot game. Returns the new game id. */
  createVsBot: (body: CreateVsBotGameBody) => Promise<string>;
  /** Creates a bot-vs-bot game. Returns the new game id. */
  createBotVsBot: (body: CreateBotVsBotGameBody) => Promise<string>;
}
