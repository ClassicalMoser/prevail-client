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
  gameId: Accessor<string>;
  side: Accessor<PlayerSide>;
  gameMode: Accessor<GameModeName>;
  getAccessToken: AccessTokenGetter;
  connect: GameSeat['connect'];
  gameState: Accessor<GameState | undefined>;
  ingestPorts: GameStateIngestPorts;
  stream: Omit<
    TableStream,
    'status' | 'fault' | 'movePlayback' | 'cardFlights'
  >;
  submission: Pick<
    SeatSubmission,
    'reset' | 'rejected' | 'release' | 'clearRejection'
  >;
  setSendChoice: Setter<((choice: PlayerChoiceEvent) => boolean) | undefined>;
}): void {
  createEffect(() => {
    const id = args.gameId();
    const humanSide = args.side();
    const getAccessToken = untrack(() => args.getAccessToken);
    const routeGameMode = untrack(() => args.gameMode());

    // Drop anything the previous game left in flight before the socket opens.
    args.stream.connecting();
    args.submission.reset();
    args.setSendChoice(undefined);
    subscribeRouteGame(args.ingestPorts, id, routeGameMode);

    const session = createSeatStreamSession({
      gameId: id,
      side: humanSide,
      connect: (connectArgs) => args.connect(connectArgs),
      getAccessToken: () => getAccessToken(['game:play']),
      gameState: args.gameState,
      gameMode: routeGameMode,
      onStatus: args.stream.statusChanged,
      onSnapshot: (gameState) => {
        ingestSeatSnapshot(args.ingestPorts, id, routeGameMode, gameState);
        args.submission.clearRejection();
        // A readable snapshot means the stream is healthy again.
        args.stream.recovered();
      },
      onFoldedState: (change) => {
        ingestFoldedGameState(args.ingestPorts, change);
      },
      onCardFlights: args.stream.fly,
      onMovePlayback: args.stream.replay,
      onRejected: args.submission.rejected,
      onStreamFault: args.stream.faulted,
      onUnlockPending: args.submission.release,
      onSendReady: (send) => {
        args.setSendChoice(() => send);
      },
    });

    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- fire-and-forget connect
    session.start();
    onCleanup(() => {
      session.dispose();
      args.setSendChoice(undefined);
      args.submission.release();
    });
  });
}

export { watchSeatStream };
