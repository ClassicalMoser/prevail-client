import { plainGameState } from '@application/gameState';
import { applyEvent } from '@classicalmoser/prevail-rules/domain';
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
import { cardFlightsFromEvent } from '../board/cardFlight';
import type { CardFlight } from '../board/cardFlight';
import { movePlaybackFromChoice } from '../board/movePlayback';
import type { MovePlayback } from '../board/movePlayback';

interface BotVsBotSessionDeps {
  gameId: string;
  connect: GameBotVsBot['connect'];
  getAccessToken: () => Promise<string | undefined>;
  readState: () => GameState | undefined;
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
  onSendReady: (step?: () => boolean) => void;
}

interface BotVsBotSession {
  start: () => Promise<void>;
  dispose: () => void;
}

function nothing(): void {
  /* No subscription is attached yet. */
}

/**
 * Non-Solid watch socket session: connect, fold the events the server applied,
 * and ask for a snapshot when a fold cannot be made. The page watches the same
 * way a seat does, so a move replays by the same mechanism.
 */
function createBotVsBotSession(deps: BotVsBotSessionDeps): BotVsBotSession {
  let disposed = false;
  let connection: GameBotVsBotConnection | undefined = undefined;
  let unsubStatus = nothing;
  let unsubMessages = nothing;

  const requestSnapshot = (): void => {
    connection?.requestGameSnapshot();
  };

  const handleMessage = (message: GameBotVsBotOutbound): void => {
    if (disposed) {
      return;
    }
    switch (message.type) {
      case 'gameSnapshot': {
        deps.onMovePlayback(undefined);
        deps.onSnapshot(message.payload);
        deps.onStepSettled();
        break;
      }
      case 'playerChoice':
      case 'gameEffect': {
        const current = deps.readState();
        if (current === undefined) {
          requestSnapshot();
          return;
        }
        try {
          const payload = message.payload;
          const next = applyEvent(payload, plainGameState(current));
          // The replay reads the state before the move and starts once the
          // move is folded in, so the board hides the resting cell at once.
          const playback =
            payload.eventType === 'playerChoice'
              ? movePlaybackFromChoice(current, payload)
              : undefined;
          // Flights read where cards sit now, so they go out before the fold.
          const flights = cardFlightsFromEvent(payload);
          if (flights.length > 0) {
            deps.onCardFlights(flights);
          }
          deps.onFolded(next);
          if (playback !== undefined) {
            deps.onMovePlayback(playback);
          }
          if (message.type === 'playerChoice') {
            deps.onStepSettled();
          }
        } catch (error) {
          // TODO(wrong): this watch holds the authoritative state and gets every event whole, so a fold that throws means client and server rules disagree. Logging and resyncing hides that; settle whether it should raise a stream fault the page shows (the table shows a fault only before the first snapshot).
          console.error('Bot-vs-bot fold failed', error, message.payload);
          deps.onStepSettled();
          requestSnapshot();
        }
        break;
      }
      case 'stepRejected': {
        deps.onStepSettled();
        deps.onStepRejected(message.payload);
        break;
      }
      case 'streamFault': {
        deps.onStepSettled();
        deps.onStreamFault(message.payload.reason);
        break;
      }
      default: {
        break;
      }
    }
  };

  const dispose = (): void => {
    disposed = true;
    unsubStatus();
    unsubMessages();
    unsubStatus = nothing;
    unsubMessages = nothing;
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
        getAccessToken: deps.getAccessToken,
      });
      if (disposed) {
        connected.close();
        return;
      }
      connection = connected;
      deps.onSendReady(() => connected.step());
      unsubStatus = connected.subscribeStatus((status) => {
        if (!disposed) {
          deps.onStatus(status);
        }
      });
      unsubMessages = connected.subscribe(handleMessage);
      requestSnapshot();
    } catch (error) {
      // TODO(composition): a failed connect keeps its reason only in the console; the page says "not available". Settle whether the reason reaches the player as a stream fault.
      console.error(error);
      if (!disposed) {
        deps.onStatus('error');
      }
    }
  };

  return { start, dispose };
}

export {
  type BotVsBotSession,
  type BotVsBotSessionDeps,
  createBotVsBotSession,
};
