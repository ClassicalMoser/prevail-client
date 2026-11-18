import type { TableConnectionStatus } from '../server/tableConnection';

/**
 * Header / status chrome for a seat play session.
 * Copy fields are always present. Idle text is `''`.
 */
interface PlaySessionChrome {
  /**
   * The socket's state. The type is borrowed from the seat port; the bot-vs-bot
   * table reuses it for its own socket.
   */
  connectionStatus: TableConnectionStatus;
  /**
   * Why the server refused the player's last choice; `''` when none is shown.
   */
  choiceRejectedMessage: string;
  /** A choice is in flight and unanswered. */
  choicePending: boolean;
  /** The last choice may be sent again. */
  canRetry: boolean;
  /**
   * What the seat is waiting for, such as the opponent's move; `''` when it is
   * not waiting.
   */
  waitHint: string;
}

export type { PlaySessionChrome };
