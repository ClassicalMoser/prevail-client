import type { GameSeatConnectionStatus } from '../server/gameSeat';

/**
 * Header / status chrome for a seat play session.
 * Copy fields are always present. Idle text is `''`.
 */
interface PlaySessionChrome {
  connectionStatus: GameSeatConnectionStatus;
  choiceRejectedMessage: string;
  choicePending: boolean;
  canRetry: boolean;
  waitHint: string;
}

export type { PlaySessionChrome };
