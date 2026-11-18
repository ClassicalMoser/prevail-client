import type {
  GameEffectEvent,
  GameState,
  ProjectedGame,
  ProjectedPlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';

/**
 * The server sent a frame this client cannot read.
 * Raised by the adapter, never sent on the wire. It is a server fault, not a
 * refusal: nothing the player chose was refused, so there is nothing
 * to retry. `reason` is a complete sentence a player can read.
 */
interface TableStreamFault {
  type: 'streamFault';
  payload: { reason: string };
}

/**
 * An event the server applied, as a table's socket delivers it. A seat's
 * choices are projected for its side; a watch's arrive whole, which the rules
 * count as projected too.
 */
type TableStreamEventFrame =
  | { type: 'playerChoice'; payload: ProjectedPlayerChoiceEvent }
  | { type: 'gameEffect'; payload: GameEffectEvent };

/**
 * The whole game as this table may see it: the state it opened on, every
 * event since, and the state now. The server sends it on connect and when
 * asked, so a table opened or reloaded mid-game has the whole game. It
 * replaces what the table held; it is never merged.
 */
interface TableStreamGameRecord {
  type: 'gameRecord';
  payload: ProjectedGame;
}

/**
 * The frames every table's socket sends, whoever sits at it: the state, the
 * whole game, each event the server applied, and a fault. Each
 * socket adds its own refusal frame.
 */
type TableStreamFrame =
  | { type: 'gameSnapshot'; payload: GameState }
  | TableStreamGameRecord
  | TableStreamEventFrame
  | TableStreamFault;

/**
 * The socket's state: opening, ready, shut, refused, or failed. A socket that
 * leaves `'open'` does not come back; the table's session opens a new one after
 * a drop (`'closed'`, `'error'`), and not after `'refused'`, which the server
 * sends on purpose (not this player's seat or watch) and would send again.
 */
type TableConnectionStatus =
  | 'connecting'
  | 'open'
  | 'closed'
  | 'refused'
  | 'error';

/**
 * What every open table socket offers, seat or watch. Each port's connection
 * adds the one thing only it sends: a seat's choice, a watch's step.
 */
interface TableConnection<TOutbound> {
  /**
   * Ask the server for the whole game, which replaces the table's (reconcile).
   * False when the socket cannot send.
   */
  requestGameRecord: () => boolean;
  /** End the socket; the session calls it when the page leaves. */
  close: () => void;
  /** Subscribe to parsed outbound frames; returns unsubscribe. */
  subscribe: (listener: (message: TOutbound) => void) => () => void;
  /** Subscribe to connection status changes; returns unsubscribe. */
  subscribeStatus: (
    listener: (status: TableConnectionStatus) => void,
  ) => () => void;
}

export type {
  TableConnection,
  TableConnectionStatus,
  TableStreamEventFrame,
  TableStreamFault,
  TableStreamFrame,
  TableStreamGameRecord,
};
