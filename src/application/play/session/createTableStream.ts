import type { ProjectedEvent } from '@classicalmoser/prevail-rules/domain';
import type { TableConnectionStatus } from '@ports';
import { createMemo, createSignal } from 'solid-js';
import type { Accessor } from 'solid-js';
import type { CardFlight, MovePlayback } from '@board';
import { gameLogFromEvents } from '@stateViews';
import type { GameLogEntry } from '@stateViews';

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
   * The events this table has folded since its game opened, as it received
   * them. A snapshot carries none, so events missed while the socket was down
   * are not here. Its length tells one ask of a choice from the next.
   */
  events: Accessor<readonly ProjectedEvent[]>;
  /** The game log: those events in words, oldest first. */
  log: Accessor<GameLogEntry[]>;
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
  /** One more event was folded onto the table's state. */
  folded: (event: ProjectedEvent) => void;
}

/** Build a table's stream view, connecting, with nothing to show yet. */
function createTableStream(): TableStream {
  // Five signals for what the table shows about its socket and its stream. They are created
  // once per table and live as long as its page; only the named transitions
  // below write them, and the socket session is their sole caller.
  const [status, setStatus] = createSignal<TableConnectionStatus>('connecting');
  const [fault, setFault] = createSignal<string | undefined>();
  const [movePlayback, setMovePlayback] = createSignal<
    MovePlayback | undefined
  >();
  const [cardFlights, setCardFlights] = createSignal<CardFlight[]>([]);
  const [events, setEvents] = createSignal<readonly ProjectedEvent[]>([]);
  // The log is the events in words, so it changes only when an event lands.
  const log = createMemo(() => gameLogFromEvents(events()));

  const stream: TableStream = {
    status,
    fault,
    movePlayback,
    cardFlights,
    events,
    log,
    connecting: () => {
      // A new game: the old game's fault, replay and events must not show on
      // the new board.
      setStatus('connecting');
      setEvents([]);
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
    folded: (event) => {
      // The record only grows while the game is open.
      setEvents((before) => [...before, event]);
    },
  };
  // The socket session reports through these; the page reads the accessors.
  return stream;
}

export { createTableStream, type TableStream };
