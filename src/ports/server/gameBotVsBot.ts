import type {
  AuthoritativeGameState,
  AuthoritativeProjectedGame,
  FailValidationResult,
  GameEffectEvent,
  PlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import type { TableConnection, TableStreamFault } from './tableConnection';

/**
 * What the watch socket sends. Events arrive as the server applied them, whole
 * and unprojected, so the page folds them as a seat does. A snapshot is the
 * authoritative state; a record is the whole game, every card in view. A
 * step that played nothing comes back as `stepRejected`.
 */
type GameBotVsBotOutbound =
  | { type: 'playerChoice'; payload: PlayerChoiceEvent }
  | { type: 'gameEffect'; payload: GameEffectEvent }
  | { type: 'gameSnapshot'; payload: AuthoritativeGameState }
  | { type: 'gameRecord'; payload: AuthoritativeProjectedGame }
  | { type: 'stepRejected'; payload: FailValidationResult }
  | TableStreamFault;

/**
 * One open watch socket. Implemented by the adapter in
 * `@infrastructure/server/adapters/gameBotVsBot`; driven by `botVsBotSession`.
 */
interface GameBotVsBotConnection extends TableConnection<GameBotVsBotOutbound> {
  /** Ask the server to play one bot choice. False when the socket cannot send. */
  step: () => boolean;
}

/** What the adapter needs to open a watch socket. */
interface GameBotVsBotConnectArgs {
  /** The bot-vs-bot game to watch. */
  gameId: string;
  /** Fresh access token for the upgrade (query param). */
  getAccessToken: () => Promise<string | undefined>;
}

/** Outbound port for the bot-vs-bot watch socket. Only the creator may connect. */
interface GameBotVsBot {
  connect: (args: GameBotVsBotConnectArgs) => Promise<GameBotVsBotConnection>;
}

export type {
  GameBotVsBot,
  GameBotVsBotConnectArgs,
  GameBotVsBotConnection,
  GameBotVsBotOutbound,
};
