import type {
  FailValidationResult,
  GameEffectEvent,
  GameForVisibility,
  PlayerChoiceEvent,
  PlayerSide,
  ProjectedPlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import type { InGameSeatOutboundMessage } from '@classicalmoser/prevail-contracts';

/** Outbound seat WebSocket message (presentation stream). */
type GameSeatOutbound = InGameSeatOutboundMessage<
  ProjectedPlayerChoiceEvent,
  GameEffectEvent,
  GameForVisibility<'whiteSeen'> | GameForVisibility<'blackSeen'>,
  FailValidationResult
>;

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
  GameSeatConnection,
  GameSeatConnectionStatus,
  GameSeatConnectArgs,
  GameSeat,
};
