import type { Accessor } from 'solid-js';
import type { CardFlight, MovePlayback } from '@board';
import type {
  GameState,
  ProjectedGame,
} from '@classicalmoser/prevail-rules/domain';
import type {
  TableConnection,
  TableConnectionStatus,
  TableStreamEventFrame,
  TableStreamFrame,
} from '@ports';
import type { TablePoint } from '@stateViews';
import { foldStreamEvent } from './foldStreamEvent';
import {
  logMovePlayback,
  logTableStreamInbound,
  logTableStreamOwnFrame,
  logTableStreamRecordRequest,
} from './logTableStream';
import type { StreamTable } from './logTableStream';

/**
 * What one table's socket session needs, and what it reports to its owner,
 * which routes each report into the signal or store that owns it. The session
 * itself holds no state a page reads. Built by `createSeatStreamSession` and
 * `createBotVsBotSession`, each time the table's game changes.
 */
interface TableStreamSessionDeps<
  TOwn extends { type: string; payload: unknown },
  TConnection extends TableConnection<TableStreamFrame | TOwn>,
> {
  /** Whose socket this is, for the dev log. */
  table: StreamTable;
  /** Opens the socket with this token getter; the port's `connect`. */
  connect: (
    getAccessToken: () => Promise<string | undefined>,
  ) => Promise<TConnection>;
  /** A fresh token for the upgrade; `undefined` when signed out. */
  getAccessToken: () => Promise<string | undefined>;
  /** The state events are folded onto; read at each event, not captured. */
  gameState: Accessor<GameState | undefined>;
  /** The socket's state changed; the header shows it. */
  onStatus: (status: TableConnectionStatus) => void;
  /** The state the server sent whole, without the game's record. */
  onSnapshot: (state: GameState) => void;
  /**
   * The whole game the server sent, on connect or on request: the state now,
   * and every point it passed through, which replace the table's own.
   */
  onRecord: (state: GameState, points: readonly TablePoint[]) => void;
  /** An event was applied: the state after it, and the event. */
  onFolded: (state: GameState, event: TableStreamEventFrame) => void;
  /** Cards are about to move: the table still shows where they are. */
  onCardFlights: (flights: CardFlight[]) => void;
  /** A move event arrived: replay it. Undefined clears a replay in progress. */
  onMovePlayback: (playback: MovePlayback | undefined) => void;
  /** The server sent something unreadable. Not a refusal: nothing to retry. */
  onStreamFault: (reason: string) => void;
  /**
   * Nothing in flight will be answered now: a snapshot landed, a fold failed,
   * a fault or a refusal arrived, or the socket was lost.
   */
  onSettled: () => void;
  /**
   * A fold failed and no snapshot could be asked for, so the board may be
   * wrong until the page is reloaded.
   */
  onFoldLost: () => void;
  /** The open socket, or `undefined` when there is none to send on. */
  onConnection: (connection?: TConnection) => void;
  /** A frame only this table gets, such as its refusal. */
  onOwnFrame: (message: TOwn) => void;
}

/** One table's socket, started once and disposed once. */
interface TableStreamSession {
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
 * How long a dropped table waits before each try to reconnect, in order: about
 * a minute in all. A server that has not come back by then is not coming back
 * for this page, and the table stays down with a connection error.
 */
const RECONNECT_DELAYS_MS: readonly number[] = [
  1000, 2000, 4000, 8000, 16_000, 30_000,
];

/**
 * What the player is told when an event could not be applied and the board was
 * reloaded from the server: the board is right now, but the two sides' rules
 * may differ, and it may happen again.
 */
const FOLD_FAILED_REASON =
  'An update from the server could not be applied here, so the board was reloaded from the server. This client and the server may be running different rules.';

/**
 * What the player is told when the game's record could not be replayed here
 * to its end: the board is the server's, but the log cannot show the table
 * after the event that failed.
 */
const REPLAY_FAILED_REASON =
  "The game's record could not be replayed here, so the log cannot show the table at its later points. The board is the server's. This client and the server may be running different rules.";

/** A game's record replayed: every point, and whether an event failed. */
interface ReplayedRecord {
  /** The opening state, then each event with the state it led to. */
  points: TablePoint[];
  /** An event could not be folded here; the points after it have no state. */
  failed: boolean;
}

/**
 * Replay a game's record, as the table folds each live event
 * (`foldStreamEvent`): the opening state, then each event with the state it
 * led to. The last point holds the record's own state, so the present is the
 * server's. An event that will not fold means the rules here and the server's
 * differ: the points after it are listed without a state, so the log names
 * them but cannot show them. Caught here, at the frame, as a live fold is.
 */
function replayRecord(
  table: StreamTable,
  record: ProjectedGame,
): ReplayedRecord {
  const points: TablePoint[] = [
    { state: record.openingState, event: undefined },
  ];
  let state: GameState | undefined = record.openingState;
  let failed = false;
  record.events.forEach((event, index) => {
    if (state !== undefined) {
      try {
        state = foldStreamEvent(state, event).next;
      } catch (error) {
        console.error(`${table} record: event ${String(index)} failed`, error);
        state = undefined;
        failed = true;
      }
    }
    points.push({ state, event });
  });
  const last = points.at(-1);
  if (last !== undefined) {
    points[points.length - 1] = { ...last, state: record.gameState };
  }

  // The game, point by point, ending at the present.
  return { points, failed };
}

/** Stands in for a subscription not yet made, or already ended. */
function unsubscribeNothing(): void {
  /* No subscription is attached yet. */
}

/** True for a frame every table gets, false for one only this table gets. */
function isTableStreamFrame<TOwn extends { type: string }>(
  message: TableStreamFrame | TOwn,
): message is TableStreamFrame {
  const shared =
    message.type === 'gameSnapshot' ||
    message.type === 'gameRecord' ||
    message.type === 'playerChoice' ||
    message.type === 'gameEffect' ||
    message.type === 'streamFault';
  // The caller learns whether the session handles the frame itself.
  return shared;
}

/**
 * Non-Solid table WebSocket session, the same for a seat and a bot-vs-bot
 * watch: connect, fold each event the server applied onto the state, request
 * snapshots. One socket at a time; call {@link TableStreamSession.dispose} to
 * tear down.
 *
 * A table that was open and drops reconnects while the player is still signed
 * in: it waits, checks for a token, opens a new socket and asks for a
 * snapshot, as on the first open. It does not reconnect a table the server
 * refused, a player who signed out, or a table that never opened.
 */
function createTableStreamSession<
  TOwn extends { type: string; payload: unknown },
  TConnection extends TableConnection<TableStreamFrame | TOwn>,
>(deps: TableStreamSessionDeps<TOwn, TConnection>): TableStreamSession {
  // Plain closure state, not signals: nothing here is read by a page.
  // `disposed`
  // makes a late frame or status after teardown a no-op, so a socket the page
  // has left cannot write into the next game's signals.
  let disposed = false;
  let connection: TConnection | undefined = undefined;
  let unsubStatus = unsubscribeNothing;
  let unsubMessages = unsubscribeNothing;
  // Tries made since the table last heard a snapshot, and the wait before the
  // next one, if one is set.
  let reconnectAttempts = 0;
  let reconnectTimer: ReturnType<typeof setTimeout> | undefined = undefined;
  // A fold that failed and is waiting for the snapshot that replaces the
  // board; the player is told once that snapshot has landed.
  let foldFailed = false;

  // Ask the server for the whole game, which is what the player may trust
  // when a fold failed or the table is empty, and which keeps the log whole.
  const requestRecord = (): boolean => {
    // No connection, so nothing could be asked.
    if (connection === undefined) {
      return false;
    }
    logTableStreamRecordRequest(deps.table);
    return connection.requestGameRecord();
  };

  // One event the server applied: fold it onto the state the table shows.
  const foldEvent = (message: TableStreamEventFrame): void => {
    const payload = message.payload;
    const current = deps.gameState();

    // No state to fold onto: ask for one rather than show a board that
    // skipped an event.
    if (current === undefined) {
      logTableStreamInbound(deps.table, message, {
        before: undefined,
        error: 'no local state yet',
      });
      console.error(`${deps.table} stream fold: no local state yet`);
      requestRecord();
      return;
    }
    try {
      const { next, playback, flights } = foldStreamEvent(current, payload);
      logTableStreamInbound(deps.table, message, {
        before: current,
        after: next,
      });
      // Cards fly before the new state lands, so they leave where they were.
      if (flights.length > 0) {
        deps.onCardFlights(flights);
      }

      // The board now shows the state after the event.
      deps.onFolded(next, message);
      if (
        payload.eventType === 'playerChoice' &&
        (payload.choiceType === 'moveUnit' ||
          payload.choiceType === 'moveCommander')
      ) {
        logMovePlayback(deps.table, playback?.frames.length);
      }

      // The unit slides along its path instead of jumping.
      if (playback !== undefined) {
        deps.onMovePlayback(playback);
      }
    } catch (error) {
      // A fold that throws means client and server rules disagree (a watch
      // gets every event whole; a seat's are projected for its side). The
      // board is resynced, and the player is told why once it has been.
      logTableStreamInbound(deps.table, message, { before: current, error });
      console.error(`${deps.table} stream fold failed`, error, payload);

      // Nothing in flight must stay locked behind an answer that will not come.
      deps.onSettled();

      // The authoritative state replaces what could not be folded.
      foldFailed = true;
      const requested = requestRecord();

      // No snapshot can be asked for: the owner says the board may be wrong.
      if (!requested) {
        deps.onFoldLost();
      }
    }
  };

  // The server sent the state whole: any replay is cut short.
  const landing = (): void => {
    reconnectAttempts = 0;
    deps.onMovePlayback(undefined);
  };

  // The state has landed: nothing is in flight, and a board an event could
  // not be applied to has been replaced, which the player is told after it
  // lands, since a landing clears the table's fault.
  const landed = (): void => {
    deps.onSettled();
    if (foldFailed) {
      foldFailed = false;
      deps.onStreamFault(FOLD_FAILED_REASON);
    }
  };

  const handleMessage = (message: TableStreamFrame | TOwn): void => {
    // A frame after teardown belongs to a game the page has left.
    if (disposed) {
      return;
    }

    // A frame only this table gets goes to its owner.
    if (!isTableStreamFrame(message)) {
      logTableStreamOwnFrame(deps.table, message);
      deps.onOwnFrame(message);
      return;
    }
    switch (message.type) {
      case 'gameSnapshot': {
        // A snapshot is the truth now: drop any replay and show it.
        logTableStreamInbound(deps.table, message);
        landing();
        deps.onSnapshot(message.payload);
        landed();
        break;
      }
      case 'gameRecord': {
        // The whole game is the truth now: the table's timeline is replaced
        // by its replay, and the board shows its state.
        logTableStreamInbound(deps.table, message);
        landing();
        const { points, failed } = replayRecord(deps.table, message.payload);
        deps.onRecord(message.payload.gameState, points);
        landed();
        // Said after it lands, since a landing clears the table's fault.
        if (failed) {
          deps.onStreamFault(REPLAY_FAILED_REASON);
        }
        break;
      }
      case 'playerChoice':
      case 'gameEffect': {
        // The table is built by applying each event the server applied.
        foldEvent(message);
        break;
      }
      case 'streamFault': {
        // The server sent something unreadable; nothing in flight is answered
        // by it.
        logTableStreamInbound(deps.table, message);
        deps.onSettled();
        deps.onStreamFault(message.payload.reason);
        break;
      }
      default: {
        // Every shared frame is handled above.
        break;
      }
    }
  };

  // Drop the current socket: stop hearing it, close it, and tell the owner it
  // can no longer send and nothing in flight will be answered.
  const letGo = (): void => {
    unsubStatus();
    unsubMessages();
    unsubStatus = unsubscribeNothing;
    unsubMessages = unsubscribeNothing;
    connection?.close();
    connection = undefined;
    deps.onConnection();
    deps.onSettled();
  };

  // Open one socket and listen to it. Answers whether it opened (or the page
  // left meanwhile, which needs no retry).
  const open = async (onDrop: () => void): Promise<boolean> => {
    // The header says Connecting, and nothing can be sent until it opens.
    deps.onStatus('connecting');
    deps.onConnection();
    try {
      const connected = await deps.connect(deps.getAccessToken);
      // The page left while the socket was opening; close it rather than leak
      // it.
      if (disposed) {
        connected.close();
        return true;
      }
      connection = connected;

      // The table may send now.
      deps.onConnection(connected);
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
        // answer to anything in flight, so the table stops waiting for one.
        letGo();

        // The server refused the table on purpose, and would again.
        if (status === 'refused') {
          return;
        }
        // A drop: the header says Disconnected, and the table tries again.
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
      requestRecord();
      return true;
    } catch (error) {
      // TODO(composition): a failed connect keeps its reason only in the console; the page says "not available". Settle whether the reason reaches the player as a stream fault.
      console.error(error);

      // No socket opened, so no answer can come to anything in flight; the
      // table stops waiting and the header says it is not available.
      if (!disposed) {
        deps.onSettled();
        deps.onStatus('error');
      }
      return false;
    }
  };

  // One try, made only while the player is signed in. Answers whether the
  // table should wait and try again.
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
      console.error(`${deps.table} reconnect: no token`, error);
      return !disposed;
    }
    if (disposed) {
      return false;
    }
    // Signed out: the server would refuse the table, so it stays down.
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
    // Every wait is spent: the table stays down and says so.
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

    // Nothing can be sent on a closed socket.
    deps.onConnection();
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
  type TableStreamSession,
  type TableStreamSessionDeps,
  createTableStreamSession,
};
