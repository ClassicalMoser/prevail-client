import type {
  FailValidationResult,
  GameEffectEvent,
  GameState,
  PlayerChoiceEvent,
  PlayerSide,
  ProjectedPlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import type { InGameSeatOutboundMessage } from '@classicalmoser/prevail-contracts';

/**
 * Outbound seat WebSocket message (presentation stream).
 * A `gameSnapshot` payload is the seat-visible {@link GameState} and nothing
 * else: the game id and mode are already known from the route.
 */
type GameSeatWireMessage = InGameSeatOutboundMessage<
  ProjectedPlayerChoiceEvent,
  GameEffectEvent,
  GameState,
  FailValidationResult
>;

/**
 * The server sent a frame this client cannot read.
 * Raised by the adapter, never sent on the wire. It is a server fault, not a
 * `choiceRejected`: nothing the player chose was refused, so there is nothing
 * to retry. `reason` is a complete sentence a player can read.
 */
interface GameSeatStreamFault {
  type: 'streamFault';
  payload: { reason: string };
}

/** Everything a seat subscriber can receive: wire messages plus stream faults. */
type GameSeatOutbound = GameSeatWireMessage | GameSeatStreamFault;

interface GameSeatConnection {
  /** Returns false when the socket cannot send (caller should unlock pending). */
  sendChoice: (choice: PlayerChoiceEvent) => boolean;
  /** Ask the server for a fresh seat-visible gameSnapshot (reconcile). */
  requestGameSnapshot: () => boolean;
  close: () => void;
  /** Subscribe to parsed outbound envelopes; returns unsubscribe. */
  subscribe: (listener: (message: GameSeatOutbound) => void) => () => void;
  /** Subscribe to connection status changes; returns unsubscribe. */
  subscribeStatus: (
    listener: (status: GameSeatConnectionStatus) => void,
  ) => () => void;
}

type GameSeatConnectionStatus = 'connecting' | 'open' | 'closed' | 'error';

interface GameSeatConnectArgs {
  gameId: string;
  side: PlayerSide;
  /** Fresh access token for the upgrade (query param). */
  getAccessToken: () => Promise<string | undefined>;
}

/** Outbound port for in-game seat WebSocket sessions. */
interface GameSeat {
  connect: (args: GameSeatConnectArgs) => Promise<GameSeatConnection>;
}

export type {
  GameSeatOutbound,
  GameSeatStreamFault,
  GameSeatConnection,
  GameSeatConnectionStatus,
  GameSeatConnectArgs,
  GameSeat,
};
