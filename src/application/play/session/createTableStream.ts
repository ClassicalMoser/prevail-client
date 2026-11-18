import type {
  GameState,
  ProjectedEvent,
} from '@classicalmoser/prevail-rules/domain';
import type { TableConnectionStatus } from '@ports';
import { createMemo, createSignal } from 'solid-js';
import type { Accessor } from 'solid-js';
import type { CardFlight, MovePlayback } from '@board';
import { gameLogFromTimeline } from '@stateViews';
import type { GameLogEntry, TablePoint } from '@stateViews';

/**
 * What a table shows about its socket, apart from the game itself: whether it
 * is connected, a fault the server caused, and the motion still playing out
 * from the last event (a move sliding across the board, cards flying).
 *
 * A seat and a bot-vs-bot watch both keep exactly this, so it has one owner.
 * The socket session reports into it through named transitions; the page reads
 * the accessors.
 */
interface TableStream {
  status: Accessor<TableConnectionStatus>;
  /** The server sent something this client cannot read. Not a rejection: nothing to retry. */
  fault: Accessor<string | undefined>;
  /** A move to replay on the board, until the board says it has finished. */
  movePlayback: Accessor<MovePlayback | undefined>;
  /** Cards about to fly between hand, in-play, and discard. Each event sets a fresh list. */
  cardFlights: Accessor<CardFlight[]>;
  /**
   * Every point the table has passed through since its game opened: each
   * state the server sent whole, and each event folded with the state it led
   * to. Events missed while the socket was down are not here.
   */
  points: Accessor<readonly TablePoint[]>;
  /** How many events have been folded: tells one ask of a choice from the next. */
  folds: Accessor<number>;
  /** The game log: the points in words, oldest first, each naming its point. */
  log: Accessor<GameLogEntry[]>;
  /** The point the player is looking at, or none for the present. */
  viewing: Accessor<number | undefined>;
  /**
   * The state to show when the player looks back, or none for the present,
   * which the table's owner holds.
   */
  shownPast: Accessor<GameState | undefined>;
  /** A new game: the old connection, fault and replay belong to the last one. */
  connecting: () => void;
  /** The socket's own status changed. */
  statusChanged: (status: TableConnectionStatus) => void;
  /** The server sent something unreadable. */
  faulted: (reason: string) => void;
  /** A readable snapshot arrived, so the stream is healthy again. */
  recovered: () => void;
  /** An event moved a unit or a commander, or a snapshot cut a replay short (undefined). */
  replay: (playback: MovePlayback | undefined) => void;
  /** An event sends these cards flying. */
  fly: (flights: CardFlight[]) => void;
  /** The board finished, or gave up, the replay. */
  playbackDone: () => void;
  /** The server sent the state whole: the table opened, or was reloaded. */
  snapshotted: (state: GameState) => void;
  /**
   * The server sent the game's every event so far, straight after a
   * snapshot: the timeline becomes that record, its last point showing the
   * snapshot. Points before it can be listed but not shown.
   */
  logged: (events: readonly ProjectedEvent[]) => void;
  /** One more event was folded onto the table's state; this is where it led. */
  folded: (event: ProjectedEvent, state: GameState) => void;
  /**
   * Show the table at a point, or at the present for none. The present is as
   * far as it goes: a point at or past the last is the present.
   */
  view: (at: number | undefined) => void;
}

/**
 * What a page needs to move a table through its past: the log, the point
 * shown, and the way to show another. The same at a seat and a watch.
 */
interface TableTimeline {
  /** The game log, each entry naming its point. */
  log: Accessor<GameLogEntry[]>;
  /** The point shown, or none for the present. */
  viewing: Accessor<number | undefined>;
  /** Show the table at a point, or at the present for none. */
  view: (at: number | undefined) => void;
}

/** Build a table's stream view, connecting, with nothing to show yet. */
function createTableStream(): TableStream {
  // Six signals for what the table shows about its socket and its timeline. They are created
  // once per table and live as long as its page; only the named transitions
  // below write them, and the socket session is their sole caller.
  const [status, setStatus] = createSignal<TableConnectionStatus>('connecting');
  const [fault, setFault] = createSignal<string | undefined>();
  const [movePlayback, setMovePlayback] = createSignal<
    MovePlayback | undefined
  >();
  const [cardFlights, setCardFlights] = createSignal<CardFlight[]>([]);
  const [points, setPoints] = createSignal<readonly TablePoint[]>([]);
  const [viewing, setViewing] = createSignal<number | undefined>();
  // The log is the points in words, so it changes only when a point lands.
  const log = createMemo(() => gameLogFromTimeline(points()));
  const folds = createMemo(
    () => points().filter((point) => point.event !== undefined).length,
  );
  const shownPast = createMemo((): GameState | undefined => {
    const at = viewing();
    // Looking at the present: the owner's state is shown.
    if (at === undefined) {
      return;
    }
    return points()[at]?.state;
  });

  const stream: TableStream = {
    status,
    fault,
    movePlayback,
    cardFlights,
    points,
    folds,
    log,
    viewing,
    shownPast,
    connecting: () => {
      // A new game: the old game's fault, replay and events must not show on
      // the new board.
      setStatus('connecting');
      setPoints([]);
      setViewing(undefined);
      setFault(undefined);
      setMovePlayback(undefined);
    },
    statusChanged: (next) => {
      // The header's connection word follows the socket.
      setStatus(next);
    },
    faulted: (reason) => {
      // The player is told the server sent something unreadable; it is not a
      // rejection of their choice.
      setFault(reason);
    },
    recovered: () => {
      // A readable snapshot arrived, so the notice goes.
      setFault(undefined);
    },
    replay: (playback) => {
      // The board slides the unit along its path instead of jumping it;
      // `undefined` cuts a replay short.
      setMovePlayback(playback);
    },
    fly: (flights) => {
      // Each event sets a fresh list, so the page animates only the cards that
      // event moved.
      setCardFlights(flights);
    },
    playbackDone: () => {
      // The board finished the replay, so the unit's resting cell shows again.
      setMovePlayback(undefined);
    },
    snapshotted: (state) => {
      // A whole state is a point of its own: where the table opened, or a
      // reload after a gap. One that follows another with no event between
      // them stands in its place, since nothing could be missing.
      setPoints((before) => {
        const last = before.at(-1);
        const kept =
          last !== undefined && last.event === undefined
            ? before.slice(0, -1)
            : before;
        return [...kept, { state, event: undefined }];
      });
    },
    logged: (events) => {
      setPoints((before) => {
        // The snapshot just before the record is where its last event led.
        const last = before.at(-1);
        const present = last?.event === undefined ? last?.state : undefined;
        if (events.length === 0) {
          return before;
        }
        return events.map((event, index) => ({
          event,
          state: index === events.length - 1 ? present : undefined,
        }));
      });
      // What was being looked at belonged to the timeline just replaced.
      setViewing(undefined);
    },
    folded: (event, state) => {
      // The timeline only grows while the game is open.
      setPoints((before) => [...before, { state, event }]);
    },
    view: (at) => {
      // Never past the present: the last point is the present itself. A
      // point the table has no state for cannot be shown.
      const last = points().length - 1;
      if (at !== undefined && at < last && points()[at]?.state === undefined) {
        return;
      }
      setViewing(at === undefined || at >= last ? undefined : Math.max(0, at));
    },
  };
  // The socket session reports through these; the page reads the accessors.
  return stream;
}

export { createTableStream, type TableStream, type TableTimeline };
