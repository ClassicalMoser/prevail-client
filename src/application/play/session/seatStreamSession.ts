import type { Accessor } from 'solid-js';
import { plainGameState } from '@application/gameState';
import { cardFlightsFromEvent } from '../board/cardFlight';
import type { CardFlight } from '../board/cardFlight';
import { movePlaybackFromChoice } from '../board/movePlayback';
import type { MovePlayback } from '../board/movePlayback';
import { applyEvent } from '@classicalmoser/prevail-rules/domain';
import type {
  FailValidationResult,
  GameModeName,
  GameState,
  PlayerChoiceEvent,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import type {
  GameSeat,
  GameSeatConnection,
  GameSeatConnectionStatus,
  GameSeatOutbound,
} from '@ports';
import {
  logMovePlayback,
  logSeatStreamInbound,
  logSeatStreamOutbound,
  logSeatStreamSnapshotRequest,
} from './logSeatStream';

interface SeatStreamSessionCallbacks {
  onStatus: (status: GameSeatConnectionStatus) => void;
  /** The seat-visible state the server sent on connect or on request. */
  onSnapshot: (gameState: GameState) => void;
  onFoldedState: (change: {
    gameId: string;
    gameMode: GameModeName;
    gameState: GameState;
  }) => void;
  /** Cards are about to move: the table still shows where they are. */
  onCardFlights: (flights: CardFlight[]) => void;
  /** A move event arrived: replay it. Undefined clears a replay in progress. */
  onMovePlayback: (playback: MovePlayback | undefined) => void;
  onRejected: (rejection: FailValidationResult) => void;
  /** The server sent something unreadable. Not a rejection: nothing to retry. */
  onStreamFault: (reason: string) => void;
  /** Cleared when a snapshot lands or a fold fails open for resync. */
  onUnlockPending: () => void;
  /** Omit or pass `undefined` when the socket cannot send. */
  onSendReady: (send?: (choice: PlayerChoiceEvent) => boolean) => void;
}

interface SeatStreamSessionDeps extends SeatStreamSessionCallbacks {
  gameId: string;
  side: PlayerSide;
  connect: GameSeat['connect'];
  getAccessToken: () => Promise<string | undefined>;
  gameState: Accessor<GameState | undefined>;
  /** The route's game mode. A snapshot carries only state, so it is not updated. */
  gameMode: GameModeName;
}

interface SeatStreamSession {
  start: () => Promise<void>;
  dispose: () => void;
  sendChoice: (choice: PlayerChoiceEvent) => boolean;
}

/**
 * Non-Solid seat WebSocket session: connect, fold events, request snapshots.
 * One connection per instance; call {@link SeatStreamSession.dispose} to tear down.
 */
function unsubscribeNothing(): void {
  /* No subscription is attached yet. */
}

function createSeatStreamSession(
  deps: SeatStreamSessionDeps,
): SeatStreamSession {
  let disposed = false;
  let connection: GameSeatConnection | undefined = undefined;
  let unsubStatus = unsubscribeNothing;
  let unsubMessages = unsubscribeNothing;

  const requestSnapshot = (): boolean => {
    if (connection === undefined) {
      return false;
    }
    logSeatStreamSnapshotRequest();
    return connection.requestGameSnapshot();
  };

  const handleMessage = (message: GameSeatOutbound): void => {
    if (disposed) {
      return;
    }
    switch (message.type) {
      case 'gameSnapshot': {
        logSeatStreamInbound(message);
        // A snapshot is the truth now: drop any replay and show it.
        deps.onMovePlayback(undefined);
        deps.onSnapshot(message.payload);
        deps.onUnlockPending();
        break;
      }
      case 'playerChoice':
      case 'gameEffect': {
        const current = deps.gameState();
        if (current === undefined) {
          logSeatStreamInbound(message, {
            before: undefined,
            error: 'no local state yet',
          });
          console.error('Seat stream fold: no local state yet');
          requestSnapshot();
          return;
        }
        try {
          // Rules must see a plain tree — store proxies break apply/fold.
          const next = applyEvent(message.payload, plainGameState(current));
          logSeatStreamInbound(message, {
            before: current,
            after: next,
          });
          // The replay is read from the state before the move, and started
          // once the move is folded in, so the board can hide the unit's
          // resting cell the moment it holds the finished move.
          const payload = message.payload;
          const playback =
            payload.eventType === 'playerChoice'
              ? movePlaybackFromChoice(current, payload)
              : undefined;
          // Flights read where cards sit now, so they go out before the fold.
          const flights = cardFlightsFromEvent(payload);
          if (flights.length > 0) {
            deps.onCardFlights(flights);
          }
          deps.onFoldedState({
            gameId: deps.gameId,
            gameMode: deps.gameMode,
            gameState: next,
          });
          if (
            payload.eventType === 'playerChoice' &&
            (payload.choiceType === 'moveUnit' ||
              payload.choiceType === 'moveCommander')
          ) {
            logMovePlayback(playback?.frames.length);
          }
          if (playback !== undefined) {
            deps.onMovePlayback(playback);
          }
        } catch (error) {
          logSeatStreamInbound(message, {
            before: current,
            error,
          });
          console.error('Seat stream fold failed', error, message.payload);
          deps.onUnlockPending();
          // Visibility-limited applies cannot fold onto seat state — resync.
          // TODO(composition): the same catch also takes a real fault (client and server rules disagreeing) and turns it into a resync. Settle which events cannot fold on a seat's view, ask that before applying, and let anything else throw.
          const requested = requestSnapshot();
          if (!requested) {
            deps.onRejected({
              errorReason:
                'Failed to apply server event locally. Your draft was kept — undo or retry, or refresh if the board looks wrong.',
              result: false,
            });
          }
        }
        break;
      }
      case 'streamFault': {
        logSeatStreamInbound(message);
        // Nothing the player sent is pending on a fault, so release the lock.
        deps.onUnlockPending();
        deps.onStreamFault(message.payload.reason);
        break;
      }
      case 'choiceRejected': {
        logSeatStreamInbound(message);
        deps.onUnlockPending();
        deps.onRejected(message.payload);
        break;
      }
      default: {
        logSeatStreamInbound(message);
        break;
      }
    }
  };

  const dispose = (): void => {
    disposed = true;
    unsubStatus();
    unsubMessages();
    unsubStatus = unsubscribeNothing;
    unsubMessages = unsubscribeNothing;
    connection?.close();
    connection = undefined;
    deps.onSendReady();
  };

  const start = async (): Promise<void> => {
    deps.onStatus('connecting');
    deps.onSendReady();
    try {
      const connected = await deps.connect({
        gameId: deps.gameId,
        side: deps.side,
        getAccessToken: deps.getAccessToken,
      });
      if (disposed) {
        connected.close();
        return;
      }
      connection = connected;
      deps.onSendReady((choice) => {
        logSeatStreamOutbound(choice);
        return connected.sendChoice(choice);
      });
      unsubStatus = connected.subscribeStatus((status) => {
        if (!disposed) {
          deps.onStatus(status);
        }
      });
      unsubMessages = connected.subscribe(handleMessage);
      // Reconcile after subscribe — do not rely on the open-time push alone.
      requestSnapshot();
    } catch (error) {
      // TODO(composition): a failed connect keeps its reason only in the console; the page says "not available". Settle whether the reason reaches the player as a stream fault.
      console.error(error);
      if (!disposed) {
        deps.onStatus('error');
      }
    }
  };

  return {
    start,
    dispose,
    sendChoice: (choice) => {
      if (connection === undefined) {
        return false;
      }
      logSeatStreamOutbound(choice);
      return connection.sendChoice(choice);
    },
  };
}

export {
  type SeatStreamSessionCallbacks,
  type SeatStreamSessionDeps,
  type SeatStreamSession,
  createSeatStreamSession,
};
