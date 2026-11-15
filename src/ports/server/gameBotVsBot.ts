import type {
  AuthoritativeGameState,
  FailValidationResult,
  GameEffectEvent,
  PlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import type { GameSeatConnectionStatus, GameSeatStreamFault } from './gameSeat';

/**
 * What the watch socket sends. Events arrive as the server applied them, whole
 * and unprojected, so the page folds them as a seat does. A snapshot is the
 * authoritative state. A step that played nothing comes back as `stepRejected`.
 */
type GameBotVsBotOutbound =
  | { type: 'playerChoice'; payload: PlayerChoiceEvent }
  | { type: 'gameEffect'; payload: GameEffectEvent }
  | { type: 'gameSnapshot'; payload: AuthoritativeGameState }
  | { type: 'stepRejected'; payload: FailValidationResult }
  | GameSeatStreamFault;

/**
 * One open watch socket. Implemented by the adapter in
 * `@infrastructure/server/adapters/gameBotVsBot`; driven by `botVsBotSession`.
 */
interface GameBotVsBotConnection {
  /** Ask the server to play one bot choice. False when the socket cannot send. */
  step: () => boolean;
  /** Ask for the current authoritative snapshot (reconcile). */
  requestGameSnapshot: () => boolean;
  /** End the watch; the session calls it when the page leaves. */
  close: () => void;
  /** Subscribe to parsed outbound messages; returns unsubscribe. */
  subscribe: (listener: (message: GameBotVsBotOutbound) => void) => () => void;
  /** Subscribe to the socket's state; returns unsubscribe. */
  subscribeStatus: (
    listener: (status: GameSeatConnectionStatus) => void,
  ) => () => void;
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
