import type { Accessor } from 'solid-js';
import type {
  FailValidationResult,
  GameState,
  ProjectedEvent,
} from '@classicalmoser/prevail-rules/domain';
import type { TablePoint } from '@stateViews';
import type {
  GameBotVsBot,
  GameBotVsBotConnection,
  GameBotVsBotOutbound,
  TableConnectionStatus,
  TableStreamFrame,
} from '@ports';
import type { CardFlight, MovePlayback } from '@board';
import { createTableStreamSession } from '../session/tableStreamSession';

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
  onStatus: (status: TableConnectionStatus) => void;
  /** The authoritative state the server sent on connect or on request. */
  onSnapshot: (state: GameState) => void;
  /**
   * The whole game the server sent, on connect or on request: the state now,
   * and every point it passed through.
   */
  onRecord: (state: GameState, points: readonly TablePoint[]) => void;
  /** An event was applied: the state after it, and the event. */
  onFolded: (state: GameState, event: ProjectedEvent) => void;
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
   * reported as status `error`, and is not retried.
   */
  start: () => Promise<void>;
  /**
   * Stops listening and closes the socket; the session cannot be started again.
   */
  dispose: () => void;
}

/** The one frame only a watch gets: the server played nothing for a step. */
type WatchOwnFrame = Exclude<GameBotVsBotOutbound, TableStreamFrame>;

/**
 * One watch socket: the table session every table runs, with what only a
 * watch has added. Its send function is Step, a bot's choice landing answers
 * the step in flight (an effect between choices does not), and a step the
 * server played nothing for is passed on as a refusal. A move replays by the
 * same mechanism as at a seat, and a dropped watch reconnects as a seat does
 * (see `createTableStreamSession`).
 */
function createBotVsBotSession(deps: BotVsBotSessionDeps): BotVsBotSession {
  const session = createTableStreamSession<
    WatchOwnFrame,
    GameBotVsBotConnection
  >({
    table: 'watch',
    connect: (getAccessToken) =>
      deps.connect({ gameId: deps.gameId, getAccessToken }),
    getAccessToken: deps.getAccessToken,
    gameState: deps.gameState,
    onStatus: deps.onStatus,
    onSnapshot: deps.onSnapshot,
    onRecord: deps.onRecord,
    // The board shows the state after the event, and a bot's choice is what a
    // step plays, so it ends the wait.
    onFolded: (state, event) => {
      deps.onFolded(state, event.payload);
      if (event.type === 'playerChoice') {
        deps.onStepSettled();
      }
    },
    onCardFlights: deps.onCardFlights,
    onMovePlayback: deps.onMovePlayback,
    onStreamFault: deps.onStreamFault,
    onSettled: deps.onStepSettled,
    // The fold failed and no snapshot can come: the watcher is told the board
    // may be wrong.
    onFoldLost: () => {
      deps.onStepRejected({
        errorReason:
          'Failed to apply a server event locally. Reload the page if the board looks wrong.',
        result: false,
      });
    },
    // Step asks the open socket for one bot choice; there is none to ask on
    // no socket.
    onConnection: (connection) => {
      if (connection === undefined) {
        deps.onSendReady();
        return;
      }
      deps.onSendReady(() => connection.step());
    },
    // The server played nothing for this step; the player is told, and may
    // step again.
    onOwnFrame: (message) => {
      deps.onStepSettled();
      deps.onStepRejected(message.payload);
    },
  });
  return session;
}

export {
  type BotVsBotSession,
  type BotVsBotSessionDeps,
  createBotVsBotSession,
};
