import type {
  GameModeName,
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import type { AccessTokenGetter, GameSeat } from '@ports';
import { createEffect, onCleanup, untrack } from 'solid-js';
import type { Accessor } from 'solid-js';
import {
  ingestFoldedGameState,
  ingestSeatSnapshot,
  subscribeRouteGame,
} from './gameStateIngest';
import type { GameStateIngestPorts } from './gameStateIngest';
import { createSeatStreamSession } from './seatStreamSession';
import type { SeatSend } from './createSeatSend';
import type { SeatSubmission } from './createSeatSubmission';
import type { TableStream } from './createTableStream';

/**
 * Open the seat socket for the current game id and side, and close it on change.
 * Reads `gameId` and `side` so a navigation reconnects. Token and mode are
 * untracked: a token refresh must not tear the socket down.
 * A new connection clears the in-flight choice. A snapshot clears a rejection.
 * `onSendReady` reports the send function the submit path calls to `seatSend`.
 */
function watchSeatStream(args: {
  /** The game on the route; a change reconnects. */
  gameId: Accessor<string>;
  /** The side on the route; a change reconnects. */
  side: Accessor<PlayerSide>;
  /** The route's mode; read once per connection. */
  gameMode: Accessor<GameModeName>;
  /** The auth port's token getter, called for each upgrade. */
  getAccessToken: AccessTokenGetter;
  /** Opens the seat socket; the `GameSeat` port's `connect`. */
  connect: GameSeat['connect'];
  /** The state events are folded onto. */
  gameState: Accessor<GameState | undefined>;
  /** The two core-store writers a snapshot or fold may use. */
  ingestPorts: GameStateIngestPorts;
  /** The table's stream: its transitions are what the socket calls. */
  stream: TableStream;
  /** The in-flight transitions a socket may call. */
  submission: Pick<
    SeatSubmission,
    'reset' | 'rejected' | 'release' | 'clearRejection'
  >;
  /** The send function's transitions: a socket opens, or is lost. */
  seatSend: Pick<SeatSend, 'ready' | 'lost'>;
}): void {
  // An effect, not a memo: it opens a socket and must close it again, which a
  // memo cannot do. It re-runs only when the route's game or side changes, and
  // then tears the old socket down first (see `onCleanup`).
  createEffect(() => {
    const id = args.gameId();
    const humanSide = args.side();

    // TODO(misleading): `args.getAccessToken` is a plain function, not an accessor, so reading it tracks nothing and `untrack` here does nothing. The token is fetched later by `getAccessToken()` inside the session. Settle by removing the `untrack`, and the comment above that says a token refresh must not reconnect, which is true for a different reason.
    const getAccessToken = untrack(() => args.getAccessToken);

    // A change of mode alone must not drop the player's socket, so it is read
    // without tracking.
    const routeGameMode = untrack(() => args.gameMode());

    // Drop anything the previous game left in flight before the socket opens.
    args.stream.connecting();
    args.submission.reset();
    args.seatSend.lost();

    // The board follows this game from now on, so the first snapshot lands on
    // the right table.
    subscribeRouteGame(args.ingestPorts, id, routeGameMode);

    // A state the server sent whole is the board now.
    const tookState = (gameState: GameState): void => {
      ingestSeatSnapshot(args.ingestPorts, id, routeGameMode, gameState);
      // A refusal shown before it is out of date.
      args.submission.clearRejection();
      // A readable state means the stream is healthy again.
      args.stream.recovered();
    };

    const session = createSeatStreamSession({
      gameId: id,
      side: humanSide,
      connect: (connectArgs) => args.connect(connectArgs),
      getAccessToken: () => getAccessToken(),
      gameState: args.gameState,
      gameMode: routeGameMode,
      onStatus: args.stream.statusChanged,
      // The seat-visible state is what the player trusts, so it replaces the
      // board.
      onSnapshot: (gameState) => {
        tookState(gameState);
        args.stream.snapshotted(gameState);
      },
      // The whole game replaces the board and the log, from its start.
      onRecord: (gameState, points) => {
        tookState(gameState);
        args.stream.recorded(points);
      },
      // Each event the server applied moves the board forward.
      onFoldedState: (change, event) => {
        ingestFoldedGameState(args.ingestPorts, change);
        args.stream.folded(event, change.gameState);
      },
      // Motion, refusal and fault go to the signals that own them.
      onCardFlights: args.stream.fly,
      onMovePlayback: args.stream.replay,
      onRejected: args.submission.rejected,
      onStreamFault: args.stream.faulted,
      onUnlockPending: args.submission.release,
      // The submit path sends through the function the socket reports.
      onSendReady: (send) => {
        // A socket reports a send function when it opens, and none when it
        // closes or has not opened yet.
        if (send === undefined) {
          args.seatSend.lost();
          return;
        }
        args.seatSend.ready(send);
      },
    });

    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- fire-and-forget connect
    session.start();
    // Leaving the game (or changing side) closes its socket. Without this the
    // old socket would keep folding events into the new game's board, and the
    // seat could send a choice for the wrong game.
    onCleanup(() => {
      session.dispose();
      args.seatSend.lost();

      // A choice in flight to the old game will never be answered.
      args.submission.release();
    });
  });
}

export { watchSeatStream };
