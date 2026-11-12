import type {
  FailValidationResult,
  GameModeName,
  GameState,
  PlayerChoiceEvent,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import type {
  AccessTokenGetter,
  GameSeat,
  GameSeatConnectionStatus,
} from '@ports';
import { createEffect, onCleanup, untrack } from 'solid-js';
import type { Accessor, Setter } from 'solid-js';
import {
  ingestFoldedGameState,
  ingestSeatSnapshot,
  subscribeRouteGame,
} from './gameStateIngest';
import type { GameStateIngestPorts } from './gameStateIngest';
import type { CardFlight } from '../board/cardFlight';
import type { MovePlayback } from '../board/movePlayback';
import { createSeatStreamSession } from './seatStreamSession';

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
  readGameState: () => GameState | undefined;
  ingestPorts: GameStateIngestPorts;
  setConnectionStatus: Setter<GameSeatConnectionStatus>;
  setChoiceRejected: Setter<FailValidationResult | undefined>;
  setStreamFault: Setter<string | undefined>;
  setMovePlayback: Setter<MovePlayback | undefined>;
  setCardFlights: Setter<CardFlight[]>;
  setChoicePending: Setter<boolean>;
  setLastAttempt: Setter<PlayerChoiceEvent | undefined>;
  setSendChoice: Setter<((choice: PlayerChoiceEvent) => boolean) | undefined>;
}): void {
  createEffect(() => {
    const id = args.gameId();
    const humanSide = args.side();
    const getAccessToken = untrack(() => args.getAccessToken);
    const routeGameMode = untrack(() => args.gameMode());

    // Drop anything the previous game left in flight before the socket opens.
    args.setConnectionStatus('connecting');
    args.setChoiceRejected(undefined);
    args.setStreamFault(undefined);
    args.setChoicePending(false);
    args.setMovePlayback(undefined);
    args.setLastAttempt(undefined);
    args.setSendChoice(undefined);
    subscribeRouteGame(args.ingestPorts, id, routeGameMode);

    const session = createSeatStreamSession({
      gameId: id,
      side: humanSide,
      connect: (connectArgs) => args.connect(connectArgs),
      getAccessToken: () => getAccessToken(['game:play']),
      readGameState: args.readGameState,
      gameMode: routeGameMode,
      onStatus: args.setConnectionStatus,
      onSnapshot: (gameState) => {
        ingestSeatSnapshot(args.ingestPorts, id, routeGameMode, gameState);
        args.setChoiceRejected(undefined);
        // A readable snapshot means the stream is healthy again.
        args.setStreamFault(undefined);
      },
      onFoldedState: (change) => {
        ingestFoldedGameState(args.ingestPorts, change);
      },
      onCardFlights: (flights) => {
        args.setCardFlights(flights);
      },
      onMovePlayback: (playback) => {
        args.setMovePlayback(playback);
      },
      onRejected: args.setChoiceRejected,
      onStreamFault: (reason) => {
        args.setStreamFault(reason);
      },
      onUnlockPending: () => {
        args.setChoicePending(false);
      },
      onSendReady: (send) => {
        args.setSendChoice(() => send);
      },
    });

    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- fire-and-forget connect
    session.start();
    onCleanup(() => {
      session.dispose();
      args.setSendChoice(undefined);
      args.setChoicePending(false);
    });
  });
}

export { watchSeatStream };
