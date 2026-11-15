import type {
  GameModeName,
  GameState,
  PlayerChoiceEvent,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import type { AccessTokenGetter, GameSeat } from '@ports';
import { createEffect, onCleanup, untrack } from 'solid-js';
import type { Accessor, Setter } from 'solid-js';
import {
  ingestFoldedGameState,
  ingestSeatSnapshot,
  subscribeRouteGame,
} from './gameStateIngest';
import type { GameStateIngestPorts } from './gameStateIngest';
import { createSeatStreamSession } from './seatStreamSession';
import type { SeatSubmission } from './createSeatSubmission';
import type { TableStream } from './createTableStream';

/**
 * Open the seat socket for the current game id and side, and close it on change.
 * Reads `gameId` and `side` so a navigation reconnects. Token and mode are
 * untracked: a token refresh must not tear the socket down.
 * A new connection clears the in-flight choice. A snapshot clears a rejection.
 * `onSendReady` stores the send function the submit path calls.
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
  /**
   * The table's stream transitions; the accessors are left out, as they are
   * only read.
   */
  stream: Omit<
    TableStream,
    'status' | 'fault' | 'movePlayback' | 'cardFlights'
  >;
  /** The in-flight transitions a socket may call. */
  submission: Pick<
    SeatSubmission,
    'reset' | 'rejected' | 'release' | 'clearRejection'
  >;
  /**
   * Stores the send function the submit path calls.
   */
  // TODO(composition): the raw setter of a signal `useSeatPlaySession` owns, handed in so the socket session can publish its send function. DESIGN asks for a named writer (`onSendReady`). Settle with the TODO(composition) on `SeatStreamSession.sendChoice`: one way to send removes this.
  setSendChoice: Setter<((choice: PlayerChoiceEvent) => boolean) | undefined>;
}): void {
  // An effect, not a memo: it opens a socket and must close it again, which a
  // memo cannot do. It re-runs only when the route's game or side changes, and
  // then tears the old socket down first (see `onCleanup`).
  createEffect(() => {
    const id = args.gameId();
    const humanSide = args.side();

    // TODO(misleading): `args.getAccessToken` is a plain function, not an accessor, so reading it tracks nothing and `untrack` here does nothing. The token is fetched later by `getAccessToken(['game:play'])` inside the session. Settle by removing the `untrack`, and the comment above that says a token refresh must not reconnect, which is true for a different reason.
    const getAccessToken = untrack(() => args.getAccessToken);

    // A change of mode alone must not drop the player's socket, so it is read
    // without tracking.
    const routeGameMode = untrack(() => args.gameMode());

    // Drop anything the previous game left in flight before the socket opens.
    args.stream.connecting();
    args.submission.reset();
    args.setSendChoice(undefined);

    // The board follows this game from now on, so the first snapshot lands on
    // the right table.
    subscribeRouteGame(args.ingestPorts, id, routeGameMode);

    const session = createSeatStreamSession({
      gameId: id,
      side: humanSide,
      connect: (connectArgs) => args.connect(connectArgs),
      getAccessToken: () => getAccessToken(['game:play']),
      gameState: args.gameState,
      gameMode: routeGameMode,
      onStatus: args.stream.statusChanged,
      // The seat-visible state is what the player trusts, so it replaces the
      // board.
      onSnapshot: (gameState) => {
        ingestSeatSnapshot(args.ingestPorts, id, routeGameMode, gameState);
        // A refusal shown before the snapshot is out of date.
        args.submission.clearRejection();
        // A readable snapshot means the stream is healthy again.
        args.stream.recovered();
      },
      // Each event the server applied moves the board forward.
      onFoldedState: (change) => {
        ingestFoldedGameState(args.ingestPorts, change);
      },
      // Motion, refusal and fault go to the signals that own them.
      onCardFlights: args.stream.fly,
      onMovePlayback: args.stream.replay,
      onRejected: args.submission.rejected,
      onStreamFault: args.stream.faulted,
      onUnlockPending: args.submission.release,
      // The submit path sends through this function. It is wrapped in a
      // function so the signal stores it and does not call it.
      onSendReady: (send) => {
        args.setSendChoice(() => send);
      },
    });

    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- fire-and-forget connect
    session.start();
    // Leaving the game (or changing side) closes its socket. Without this the
    // old socket would keep folding events into the new game's board, and the
    // seat could send a choice for the wrong game.
    onCleanup(() => {
      session.dispose();
      args.setSendChoice(undefined);

      // A choice in flight to the old game will never be answered.
      args.submission.release();
    });
  });
}

export { watchSeatStream };
