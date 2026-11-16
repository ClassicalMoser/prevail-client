import type { Accessor } from 'solid-js';
import type { CardFlight, MovePlayback } from '@board';
import { foldStreamEvent } from './foldStreamEvent';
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

/**
 * What the socket session reports to its owner (`watchSeatStream`), which
 * routes each into the signal or store that owns it. The session itself holds
 * no state a page reads.
 */
interface SeatStreamSessionCallbacks {
  /** The socket's state changed; the header shows it. */
  onStatus: (status: GameSeatConnectionStatus) => void;
  /** The seat-visible state the server sent on connect or on request. */
  onSnapshot: (gameState: GameState) => void;
  /** The state after one more event was folded onto the seat's view. */
  onFoldedState: (change: {
    gameId: string;
    gameMode: GameModeName;
    gameState: GameState;
  }) => void;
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

/**
 * How long a dropped seat waits before each try to reconnect, in order: about
 * a minute in all. A server that has not come back by then is not coming back
 * for this page, and the seat stays down with a connection error.
 */
const RECONNECT_DELAYS_MS: readonly number[] = [
  1000, 2000, 4000, 8000, 16_000, 30_000,
];

/** Stands in for a subscription not yet made, or already ended. */
function unsubscribeNothing(): void {
  /* No subscription is attached yet. */
}

/**
 * Non-Solid seat WebSocket session: connect, fold events, request snapshots.
 * One socket at a time; call {@link SeatStreamSession.dispose} to tear down.
 *
 * A seat that was open and drops reconnects while the player is still signed
 * in: it waits, checks for a token, opens a new socket and asks for a
 * snapshot, as on the first open. It does not reconnect a seat the server
 * refused, a player who signed out, or a table that never opened.
 */
function createSeatStreamSession(
  deps: SeatStreamSessionDeps,
): SeatStreamSession {
  // Plain closure state, not signals: nothing here is read by a page.
  // `disposed`
  // makes a late frame or status after teardown a no-op, so a socket the page
  // has left cannot write into the next game's signals.
  let disposed = false;
  let connection: GameSeatConnection | undefined = undefined;
  let unsubStatus = unsubscribeNothing;
  let unsubMessages = unsubscribeNothing;
  // Tries made since the seat last heard a snapshot, and the wait before the
  // next one, if one is set.
  let reconnectAttempts = 0;
  let reconnectTimer: ReturnType<typeof setTimeout> | undefined = undefined;

  // Ask the server for the seat-visible state, which is what the player may
  // trust when a fold failed or the table is empty.
  const requestSnapshot = (): boolean => {
    // No connection, so nothing could be asked.
    if (connection === undefined) {
      return false;
    }
    logSeatStreamSnapshotRequest();
    return connection.requestGameSnapshot();
  };

  const handleMessage = (message: GameSeatOutbound): void => {
    // A frame after teardown belongs to a game the page has left.
    if (disposed) {
      return;
    }
    switch (message.type) {
      case 'gameSnapshot': {
        logSeatStreamInbound(message);
        // The server took the seat back, so a later drop starts its waits
        // from the shortest again.
        reconnectAttempts = 0;
        // A snapshot is the truth now: drop any replay and show it.
        deps.onMovePlayback(undefined);
        deps.onSnapshot(message.payload);

        // The server has spoken, so the seat no longer waits on the last
        // choice.
        deps.onUnlockPending();
        break;
      }
      case 'playerChoice':
      case 'gameEffect': {
        // The seat's view is rebuilt by applying each event the server applied.
        const current = deps.gameState();

        // No state to fold onto: ask for one rather than show a board that
        // skipped an event.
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
          const payload = message.payload;
          // The event is applied to the table as the server applied it.
          const { next, playback, flights } = foldStreamEvent(current, payload);
          logSeatStreamInbound(message, {
            before: current,
            after: next,
          });
          // Cards fly before the new state lands, so they leave where they
          // were.
          if (flights.length > 0) {
            deps.onCardFlights(flights);
          }

          // The board now shows the state after the event.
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
          // The unit slides along its path instead of jumping.
          if (playback !== undefined) {
            deps.onMovePlayback(playback);
          }
        } catch (error) {
          logSeatStreamInbound(message, {
            before: current,
            error,
          });
          console.error('Seat stream fold failed', error, message.payload);

          // The seat must not stay locked behind an answer that will not come.
          deps.onUnlockPending();
          // Visibility-limited applies cannot fold onto seat state — resync.
          // TODO(composition): the same catch also takes a real fault (client and server rules disagreeing) and turns it into a resync. Settle which events cannot fold on a seat's view, ask that before applying, and let anything else throw.
          // The seat-visible state replaces what could not be folded.
          const requested = requestSnapshot();

          // No way to resync: the player is told, with the draft kept.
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

        // The server answered, so the seat stops waiting; the draft stays and
        // the player is told why.
        deps.onUnlockPending();
        deps.onRejected(message.payload);
        break;
      }
      default: {
        // A frame this client has no use for is logged and ignored.
        logSeatStreamInbound(message);
        break;
      }
    }
  };

  // The socket is gone, by a drop or by the page: stop hearing it. Nothing
  // can be sent on it, and no answer to a choice in flight will come over it.
  const letGo = (): void => {
    unsubStatus();
    unsubMessages();
    unsubStatus = unsubscribeNothing;
    unsubMessages = unsubscribeNothing;
    connection?.close();
    connection = undefined;
    deps.onSendReady();
    deps.onUnlockPending();
  };

  // Open a socket, hear it, and ask for a snapshot. Answers whether it opened;
  // a socket that cannot open is logged, and the caller decides what follows.
  // `onDrop` is what the seat does if this socket later drops.
  const open = async (onDrop: () => void): Promise<boolean> => {
    // The header says Connecting and the seat cannot send until the socket
    // opens.
    deps.onStatus('connecting');
    deps.onSendReady();
    try {
      const connected = await deps.connect({
        gameId: deps.gameId,
        side: deps.side,
        getAccessToken: deps.getAccessToken,
      });
      // The page left while the socket was opening; close it rather than leak
      // it.
      if (disposed) {
        connected.close();
        return true;
      }
      connection = connected;

      // The seat may send now.
      deps.onSendReady((choice) => {
        logSeatStreamOutbound(choice);
        return connected.sendChoice(choice);
      });
      // Messages are folded as they arrive.
      unsubMessages = connected.subscribe(handleMessage);
      // What the socket says of itself. A status from a socket already let
      // go is stale and ignored.
      const stopStatus = connected.subscribeStatus((status) => {
        if (disposed || connection !== connected) {
          return;
        }
        deps.onStatus(status);
        if (status === 'connecting' || status === 'open') {
          return;
        }

        // Closed, failed or refused: the socket cannot carry the server's
        // answer to a choice in flight, so the seat stops waiting for one.
        letGo();

        // The server refused the seat on purpose, and would again.
        if (status === 'refused') {
          return;
        }
        // A drop: the header says Disconnected, and the seat tries again.
        onDrop();
      });
      // The socket dropped while its status was being subscribed to (a new
      // subscriber hears the current status at once); it is already let go.
      if (connection !== connected) {
        stopStatus();
        return true;
      }
      unsubStatus = stopStatus;
      // Reconcile after subscribe — do not rely on the open-time push alone.
      requestSnapshot();
      return true;
    } catch (error) {
      // TODO(composition): a failed connect keeps its reason only in the console; the page says "not available". Settle whether the reason reaches the player as a stream fault.
      console.error(error);

      // No socket opened, so no answer can come to a choice in flight; the
      // seat stops waiting and the header says the table is not available.
      if (!disposed) {
        deps.onUnlockPending();
        deps.onStatus('error');
      }
      return false;
    }
  };

  // One try, made only while the player is signed in. Answers whether the
  // seat should wait and try again.
  const tryReconnect = async (onDrop: () => void): Promise<boolean> => {
    if (disposed) {
      return false;
    }
    // The token fetch is a boundary: a fault there (the network, the auth
    // service) is one failed try, logged with its reason.
    let token: string | undefined = undefined;
    try {
      token = await deps.getAccessToken();
    } catch (error) {
      console.error('Seat reconnect: no token', error);
      return !disposed;
    }
    if (disposed) {
      return false;
    }
    // Signed out: the server would refuse the seat, so it stays down.
    if (token === undefined) {
      deps.onStatus('closed');
      return false;
    }
    const opened = await open(onDrop);
    // A socket that would not open is one failed try.
    return !opened && !disposed;
  };

  // Wait, then try again, longer each time, until the waits run out.
  const reconnectAfterWait = (): void => {
    const delay = RECONNECT_DELAYS_MS[reconnectAttempts];
    // Every wait is spent: the seat stays down and says so.
    if (delay === undefined) {
      deps.onStatus('error');
      return;
    }
    reconnectAttempts += 1;
    reconnectTimer = setTimeout(async () => {
      reconnectTimer = undefined;
      // `tryReconnect` catches at its boundaries and never rejects.
      const again = await tryReconnect(reconnectAfterWait);
      if (again) {
        reconnectAfterWait();
      }
    }, delay);
  };

  // The page left the game: stop every callback first, so nothing the socket
  // says afterwards reaches signals the next game owns.
  const dispose = (): void => {
    disposed = true;
    if (reconnectTimer !== undefined) {
      clearTimeout(reconnectTimer);
      reconnectTimer = undefined;
    }
    unsubStatus();
    unsubMessages();
    unsubStatus = unsubscribeNothing;
    unsubMessages = unsubscribeNothing;
    connection?.close();
    connection = undefined;

    // No send function remains for a closed socket.
    deps.onSendReady();
  };

  // The first open. A table that never opened is not retried: the player is
  // told it is not available.
  const start = async (): Promise<void> => {
    await open(reconnectAfterWait);
  };

  return {
    start,
    dispose,
  };
}

export {
  type SeatStreamSessionCallbacks,
  type SeatStreamSessionDeps,
  type SeatStreamSession,
  createSeatStreamSession,
};
