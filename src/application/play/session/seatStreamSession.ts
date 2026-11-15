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
   * reported as status `error`.
   */
  start: () => Promise<void>;
  /**
   * Stops listening and closes the socket; the session cannot be started again.
   */
  dispose: () => void;
  /**
   * Sends a choice; false when there is no open connection.
   */
  // TODO(composition): production never calls this: `useSeatPlaySession` sends through the function `onSendReady` pushes into a signal. Two ways to send exist for one socket. Settle by keeping one, and dropping the other with its tests.
  sendChoice: (choice: PlayerChoiceEvent) => boolean;
}

// TODO(misleading): the header below describes `createSeatStreamSession`, but it sits on `unsubscribeNothing`. Settle by moving it to `createSeatStreamSession`.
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
  // Plain closure state, not signals: nothing here is read by a page.
  // `disposed`
  // makes a late frame or status after teardown a no-op, so a socket the page
  // has left cannot write into the next game's signals.
  let disposed = false;
  let connection: GameSeatConnection | undefined = undefined;
  let unsubStatus = unsubscribeNothing;
  let unsubMessages = unsubscribeNothing;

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

  // The page left the game: stop every callback first, so nothing the socket
  // says afterwards reaches signals the next game owns.
  const dispose = (): void => {
    disposed = true;
    unsubStatus();
    unsubMessages();
    unsubStatus = unsubscribeNothing;
    unsubMessages = unsubscribeNothing;
    connection?.close();
    connection = undefined;

    // No send function remains for a closed socket.
    deps.onSendReady();
  };

  const start = async (): Promise<void> => {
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
        return;
      }
      connection = connected;

      // The seat may send now.
      deps.onSendReady((choice) => {
        logSeatStreamOutbound(choice);
        return connected.sendChoice(choice);
      });
      // TODO(composition): a seat whose socket closes or fails stays closed; nothing reconnects. Settle whether a dropped seat reconnects and asks for a snapshot, or the player reloads.
      unsubStatus = connected.subscribeStatus((status) => {
        if (disposed) {
          return;
        }

        // A socket that has closed or failed cannot carry the server's answer
        // to a choice in flight, so the seat stops waiting for one; the
        // header shows why nothing more arrives.
        if (status === 'closed' || status === 'error') {
          deps.onUnlockPending();
        }
        deps.onStatus(status);
      });
      // Messages are folded as they arrive.
      unsubMessages = connected.subscribe(handleMessage);
      // Reconcile after subscribe — do not rely on the open-time push alone.
      requestSnapshot();
    } catch (error) {
      // TODO(composition): a failed connect keeps its reason only in the console; the page says "not available". Settle whether the reason reaches the player as a stream fault.
      console.error(error);

      // No socket opened, so no answer can come to a choice in flight; the
      // seat stops waiting and the header says the table is not available.
      if (!disposed) {
        deps.onUnlockPending();
        deps.onStatus('error');
      }
    }
  };

  return {
    start,
    dispose,
    sendChoice: (choice) => {
      // No connection, so nothing is sent and the caller keeps the draft.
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
