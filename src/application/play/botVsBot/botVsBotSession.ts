import type { Accessor } from 'solid-js';
import type {
  FailValidationResult,
  GameState,
} from '@classicalmoser/prevail-rules/domain';
import type {
  GameBotVsBot,
  GameBotVsBotConnection,
  GameBotVsBotOutbound,
  GameSeatConnectionStatus,
} from '@ports';
import type { CardFlight, MovePlayback } from '@board';
import { foldStreamEvent } from '../session/foldStreamEvent';

/**
 * What the watch socket session needs, and what it reports to its owner
 * (`useBotVsBotTable`), which routes each report into the signal that owns it.
 * Built each time the watched game changes.
 */
interface BotVsBotSessionDeps {
  /** The bot-vs-bot game to watch. */
  gameId: string;
  /** Opens the watch socket; the `GameBotVsBot` port's `connect`. */
  connect: GameBotVsBot['connect'];
  /** A fresh token for the upgrade; `undefined` when signed out. */
  getAccessToken: () => Promise<string | undefined>;
  /** The state events are folded onto; read at each event, not captured. */
  gameState: Accessor<GameState | undefined>;
  /** The socket's state changed; the header shows it. */
  onStatus: (status: GameSeatConnectionStatus) => void;
  /** The authoritative state the server sent on connect or on request. */
  onSnapshot: (state: GameState) => void;
  /** An event was applied: this is the state after it. */
  onFolded: (state: GameState) => void;
  /** Cards are about to move: the table still shows where they are. */
  onCardFlights: (flights: CardFlight[]) => void;
  /** A move event arrived: replay it. Undefined clears a replay in progress. */
  onMovePlayback: (playback: MovePlayback | undefined) => void;
  /** The server played nothing for a step. */
  onStepRejected: (rejection: FailValidationResult) => void;
  /** The server sent something unreadable. */
  onStreamFault: (reason: string) => void;
  /** A choice landed, or the step ended without one: the step is no longer in flight. */
  onStepSettled: () => void;
  /**
   * The function that asks the server to play a step; omitted when the socket
   * cannot send.
   */
  onSendReady: (step?: () => boolean) => void;
}

/** One watch socket, started once and disposed once. */
interface BotVsBotSession {
  /**
   * Opens the socket and starts folding. Never rejects: a failed connect is
   * reported as status `error`.
   */
  start: () => Promise<void>;
  /**
   * Stops listening and closes the socket; the session cannot be started again.
   */
  dispose: () => void;
}

/** A subscription that has not been attached: calling it does nothing. */
function nothing(): void {
  /* No subscription is attached yet. */
}

/**
 * Non-Solid watch socket session: connect, fold the events the server applied,
 * and ask for a snapshot when a fold cannot be made. The page watches the same
 * way a seat does, so a move replays by the same mechanism.
 */
function createBotVsBotSession(deps: BotVsBotSessionDeps): BotVsBotSession {
  // Plain closure state, not signals. `disposed` makes a late frame after
  // teardown a no-op, so a socket the page has left cannot write into the next
  // game's table.
  let disposed = false;
  let connection: GameBotVsBotConnection | undefined = undefined;
  let unsubStatus = nothing;
  let unsubMessages = nothing;

  // Ask the server for the authoritative state, which replaces whatever the
  // fold could not follow.
  const requestSnapshot = (): void => {
    connection?.requestGameSnapshot();
  };

  const handleMessage = (message: GameBotVsBotOutbound): void => {
    // A frame after teardown belongs to a game the page has left.
    if (disposed) {
      return;
    }
    switch (message.type) {
      case 'gameSnapshot': {
        // A snapshot is the truth now: drop any replay and show it.
        deps.onMovePlayback(undefined);
        deps.onSnapshot(message.payload);

        // The server has spoken, so the step is no longer in flight.
        deps.onStepSettled();
        break;
      }
      case 'playerChoice':
      case 'gameEffect': {
        // The table is built by applying each event the server applied.
        const current = deps.gameState();

        // No state to fold onto: ask for one rather than show a board that
        // skipped an event.
        if (current === undefined) {
          requestSnapshot();
          return;
        }
        try {
          const { next, playback, flights } = foldStreamEvent(
            current,
            message.payload,
          );
          // Cards fly before the new state lands, so they leave where they
          // were.
          if (flights.length > 0) {
            deps.onCardFlights(flights);
          }

          // The board now shows the state after the event.
          deps.onFolded(next);

          // The unit slides along its path instead of jumping.
          if (playback !== undefined) {
            deps.onMovePlayback(playback);
          }

          // A bot's choice is what a step plays, so it ends the wait; an effect
          // between choices does not.
          if (message.type === 'playerChoice') {
            deps.onStepSettled();
          }
        } catch (error) {
          // TODO(wrong): this watch holds the authoritative state and gets every event whole, so a fold that throws means client and server rules disagree. Logging and resyncing hides that; settle whether it should raise a stream fault the page shows (the table shows a fault only before the first snapshot).
          console.error('Bot-vs-bot fold failed', error, message.payload);

          // Step must not stay locked behind an answer that will not come.
          deps.onStepSettled();

          // The authoritative state replaces what could not be folded.
          requestSnapshot();
        }
        break;
      }
      case 'stepRejected': {
        // The server played nothing for this step; the player is told, and may
        // step again.
        deps.onStepSettled();
        deps.onStepRejected(message.payload);
        break;
      }
      case 'streamFault': {
        // The server sent something unreadable; no step is answered by it.
        deps.onStepSettled();
        deps.onStreamFault(message.payload.reason);
        break;
      }
      default: {
        // A frame this watch has no use for is ignored.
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
    unsubStatus = nothing;
    unsubMessages = nothing;
    connection?.close();
    connection = undefined;

    // No step can be sent on a closed socket.
    deps.onSendReady();
  };

  const start = async (): Promise<void> => {
    // The header says Connecting and Step is off until the socket opens.
    deps.onStatus('connecting');
    deps.onSendReady();
    try {
      const connected = await deps.connect({
        gameId: deps.gameId,
        getAccessToken: deps.getAccessToken,
      });
      // The page left while the socket was opening; close it rather than leak
      // it.
      if (disposed) {
        connected.close();
        return;
      }
      connection = connected;

      // Step may be pressed now.
      deps.onSendReady(() => connected.step());

      // TODO(composition): a watch whose socket closes or fails stays closed; nothing reconnects. Settle whether a dropped watch reconnects and asks for a snapshot, or the viewer reloads.
      unsubStatus = connected.subscribeStatus((status) => {
        if (disposed) {
          return;
        }

        // A socket that has closed or failed cannot carry the answer to a
        // step in flight, so the step ends; the header shows why.
        if (status === 'closed' || status === 'error') {
          deps.onStepSettled();
        }
        deps.onStatus(status);
      });
      // Messages are folded as they arrive.
      unsubMessages = connected.subscribe(handleMessage);

      // Reconcile after subscribe, so the first state does not depend on the
      // open-time push alone.
      requestSnapshot();
    } catch (error) {
      // TODO(composition): a failed connect keeps its reason only in the console; the page says "not available". Settle whether the reason reaches the player as a stream fault.
      console.error(error);

      // No socket opened, so no step can be answered; Step is not left
      // waiting, and the header says the table is not available.
      if (!disposed) {
        deps.onStepSettled();
        deps.onStatus('error');
      }
    }
  };

  // The table starts it when a game is chosen and disposes it when the game
  // changes or the page leaves.
  return { start, dispose };
}

export {
  type BotVsBotSession,
  type BotVsBotSessionDeps,
  createBotVsBotSession,
};
