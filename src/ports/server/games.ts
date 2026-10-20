import type {
  BotVsBotStepData,
  CreateBotVsBotGameBody,
  CreateVsBotGameBody,
} from '@classicalmoser/prevail-contracts';
import type { GameForVisibility } from '@classicalmoser/prevail-rules/domain';

/**
 * Outbound port for game session HTTP commands.
 * Vs-bot returns the new id and the seat page continues on the socket.
 * Bot-vs-bot stays on these three calls: create, refresh, and one choice per step.
 * There is no human seat on that game, so this port does not open one.
 */
export interface Games {
  /** Creates a human-vs-bot game. Returns the new game id. */
  createVsBot: (body: CreateVsBotGameBody) => Promise<string>;
  /**
   * Creates a bot-vs-bot game.
   * The route returns the authoritative opening game. This port keeps the id.
   * The watch page loads that game with {@link Games.getBotVsBot}.
   */
  createBotVsBot: (body: CreateBotVsBotGameBody) => Promise<string>;
  /** Current authoritative bot-vs-bot game. Does not play a choice. */
  getBotVsBot: (gameId: string) => Promise<GameForVisibility<'authoritative'>>;
  /**
   * Plays one bot choice.
   * The opening choose-card prompt belongs to both seats until one card is in;
   * the server plays white first. Do not call again while a step is in flight.
   */
  stepBotVsBot: (gameId: string) => Promise<BotVsBotStepData>;
}
