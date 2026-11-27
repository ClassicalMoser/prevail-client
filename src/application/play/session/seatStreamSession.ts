import type { Accessor } from 'solid-js';
import type { CardFlight, MovePlayback } from '@board';
import type {
  FailValidationResult,
  GameModeName,
  GameState,
  PlayerChoiceEvent,
  PlayerSide,
  ProjectedEvent,
} from '@classicalmoser/prevail-rules/domain';
import type { TablePoint } from '@stateViews';
import type {
  GameSeat,
  GameSeatConnection,
  GameSeatOutbound,
  TableConnectionStatus,
  TableStreamFrame,
} from '@ports';
import { logSeatStreamOutbound } from './logTableStream';
import { createTableStreamSession } from './tableStreamSession';
import type { TableStreamSession } from './tableStreamSession';

/**
 * What the socket session reports to its owner (`watchSeatStream`), which
 * routes each into the signal or store that owns it. The session itself holds
 * no state a page reads.
 */
interface SeatStreamSessionCallbacks {
  /** The socket's state changed; the header shows it. */
  onStatus: (status: TableConnectionStatus) => void;
  /** The seat-visible state the server sent on connect or on request. */
  onSnapshot: (gameState: GameState) => void;
  /**
   * The whole game the server sent, on connect or on request: the state now,
   * and every point it passed through.
   */
  onRecord: (state: GameState, points: readonly TablePoint[]) => void;
  /**
   * The state after one more event was folded onto the seat's view, and the
   * event, as the seat received it.
   */
  onFoldedState: (
    change: {
      gameId: string;
      gameMode: GameModeName;
      gameState: GameState;
    },
    event: ProjectedEvent,
  ) => void;
  /** Cards are about to move: the table still shows where they are. */
  onCardFlights: (flights: CardFlight[]) => void;
  /** A move event arrived: replay it. Undefined clears a replay in progress. */
  onMovePlayback: (playback: MovePlayback | undefined) => void;
  /**
   * The server refused the player's choice, or a fold failed with no way to
   * resync.
   */
  onRejected: (rejection: FailValidationResult) => void;
  /** The server sent something unreadable. Not a rejection: nothing to retry. */
  onStreamFault: (reason: string) => void;
  /** Cleared when a snapshot lands or a fold fails open for resync. */
  onUnlockPending: () => void;
  /** Omit or pass `undefined` when the socket cannot send. */
  onSendReady: (send?: (choice: PlayerChoiceEvent) => boolean) => void;
}

/**
 * What the session needs to open and run one seat's socket. Built by
 * `watchSeatStream` each time the game or side changes.
 */
interface SeatStreamSessionDeps extends SeatStreamSessionCallbacks {
  /** The game the seat sits in. */
  gameId: string;
  /** The side the seat plays. */
  side: PlayerSide;
  /** Opens the socket; the `GameSeat` port's `connect`. */
  connect: GameSeat['connect'];
  /** A fresh token for the upgrade; `undefined` when signed out. */
  getAccessToken: () => Promise<string | undefined>;
  /** The state events are folded onto; read at each event, not captured. */
  gameState: Accessor<GameState | undefined>;
  /** The route's game mode. A snapshot carries only state, so it is not updated. */
  gameMode: GameModeName;
}

/** One seat's socket, started once and disposed once. */
interface SeatStreamSession {
  /**
   * Opens the socket and starts folding. Never rejects: a failed connect is
   * reported as status `error`, and is not retried.
   */
  start: () => Promise<void>;
  /**
   * Stops listening and closes the socket; the session cannot be started again.
   */
  dispose: () => void;
}

/** The one frame only a seat gets: the server refused its choice. */
type SeatOwnFrame = Exclude<GameSeatOutbound, TableStreamFrame>;

/**
 * One seat's socket: the table session every table runs, with what only a seat
 * has added. The connection is opened as the seat's side, its send function
 * is the seat's choice, a folded state is handed on with the game it belongs
 * to, and a refused choice is passed on as a rejection.
 *
 * A seat that was open and drops reconnects while the player is still signed
 * in (see `createTableStreamSession`).
 */
function createSeatStreamSession(
  deps: SeatStreamSessionDeps,
): SeatStreamSession {
  const session: TableStreamSession = createTableStreamSession<
    SeatOwnFrame,
    GameSeatConnection
  >({
    table: 'seat',
    connect: (getAccessToken) =>
      deps.connect({ gameId: deps.gameId, side: deps.side, getAccessToken }),
    getAccessToken: deps.getAccessToken,
    gameState: deps.gameState,
    onStatus: deps.onStatus,
    onSnapshot: deps.onSnapshot,
    onRecord: deps.onRecord,
    // The store takes a fold with the game and mode it belongs to.
    onFolded: (gameState, frame) => {
      deps.onFoldedState(
        {
          gameId: deps.gameId,
          gameMode: deps.gameMode,
          gameState,
        },
        frame.payload,
      );
    },
    onCardFlights: deps.onCardFlights,
    onMovePlayback: deps.onMovePlayback,
    onStreamFault: deps.onStreamFault,
    onSettled: deps.onUnlockPending,
    // The fold failed and no snapshot can come: the player keeps the draft and
    // is told what to do.
    onFoldLost: () => {
      deps.onRejected({
        errorReason:
          'Failed to apply server event locally. Your draft was kept — undo or retry, or refresh if the board looks wrong.',
        result: false,
      });
    },
    // The seat sends its choice on the open socket, and nothing on none.
    onConnection: (connection) => {
      if (connection === undefined) {
        deps.onSendReady();
        return;
      }
      deps.onSendReady((choice) => {
        logSeatStreamOutbound(choice);
        return connection.sendChoice(choice);
      });
    },
    // A frame for this seat alone.
    onOwnFrame: (message) => {
      // The other player's presence is sent only in a live game between two
      // players, which this client does not seat yet; a bot never drops.
      if (message.type === 'opponentConnection') {
        return;
      }

      // The server refused the player's choice: the seat stops waiting and
      // the player is told why.
      deps.onUnlockPending();
      deps.onRejected(message.payload);
    },
  });
  return session;
}

export {
  type SeatStreamSessionCallbacks,
  type SeatStreamSessionDeps,
  type SeatStreamSession,
  createSeatStreamSession,
};
