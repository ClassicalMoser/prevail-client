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

interface GameBotVsBotConnection {
  /** Ask the server to play one bot choice. False when the socket cannot send. */
  step: () => boolean;
  /** Ask for the current authoritative snapshot (reconcile). */
  requestGameSnapshot: () => boolean;
  close: () => void;
  /** Subscribe to parsed outbound messages; returns unsubscribe. */
  subscribe: (listener: (message: GameBotVsBotOutbound) => void) => () => void;
  subscribeStatus: (
    listener: (status: GameSeatConnectionStatus) => void,
  ) => () => void;
}

interface GameBotVsBotConnectArgs {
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
