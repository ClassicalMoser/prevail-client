import type {
  FailValidationResult,
  GameEffectEvent,
  GameState,
  PlayerChoiceEvent,
  PlayerSide,
  ProjectedEvent,
  ProjectedPlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import type { InGameSeatOutboundMessage } from '@classicalmoser/prevail-contracts';
import type { TableConnection, TableStreamFault } from './tableConnection';

/**
 * Outbound seat WebSocket message (presentation stream).
 * A `gameSnapshot` payload is the seat-visible {@link GameState} and nothing
 * else: the game id and mode are already known from the route. An `eventLog`
 * follows it: every event so far, projected for this seat.
 */
type GameSeatWireMessage = InGameSeatOutboundMessage<
  ProjectedPlayerChoiceEvent,
  GameEffectEvent,
  GameState,
  readonly ProjectedEvent[],
  FailValidationResult
>;

/** Everything a seat subscriber can receive: wire messages plus stream faults. */
type GameSeatOutbound = GameSeatWireMessage | TableStreamFault;

/**
 * One open seat socket. Implemented by the adapter in
 * `@infrastructure/server/adapters/gameSeat`; driven by `seatStreamSession` over `tableStreamSession`.
 */
interface GameSeatConnection extends TableConnection<GameSeatOutbound> {
  /** Returns false when the socket cannot send (caller should unlock pending). */
  sendChoice: (choice: PlayerChoiceEvent) => boolean;
}

/** What the adapter needs to open a seat socket. */
interface GameSeatConnectArgs {
  /** The game the seat sits in. */
  gameId: string;
  /** The side this seat plays. */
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
  GameSeatConnection,
  GameSeatConnectArgs,
  GameSeat,
};
