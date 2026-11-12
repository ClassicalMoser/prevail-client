import type { GameSeatConnectionStatus } from '@ports';
import { createSignal } from 'solid-js';
import type { Accessor } from 'solid-js';
import type { CardFlight } from '../board/cardFlight';
import type { MovePlayback } from '../board/movePlayback';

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
  status: Accessor<GameSeatConnectionStatus>;
  /** The server sent something this client cannot read. Not a rejection: nothing to retry. */
  fault: Accessor<string | undefined>;
  /** A move to replay on the board, until the board says it has finished. */
  movePlayback: Accessor<MovePlayback | undefined>;
  /** Cards about to fly between hand, in-play, and discard. Each event sets a fresh list. */
  cardFlights: Accessor<CardFlight[]>;
  /** A new game: the old connection, fault and replay belong to the last one. */
  connecting: () => void;
  /** The socket's own status changed. */
  statusChanged: (status: GameSeatConnectionStatus) => void;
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
}

/** Build a table's stream view, connecting, with nothing to show yet. */
function createTableStream(): TableStream {
  const [status, setStatus] =
    createSignal<GameSeatConnectionStatus>('connecting');
  const [fault, setFault] = createSignal<string | undefined>();
  const [movePlayback, setMovePlayback] = createSignal<
    MovePlayback | undefined
  >();
  const [cardFlights, setCardFlights] = createSignal<CardFlight[]>([]);

  const stream: TableStream = {
    status,
    fault,
    movePlayback,
    cardFlights,
    connecting: () => {
      setStatus('connecting');
      setFault(undefined);
      setMovePlayback(undefined);
    },
    statusChanged: (next) => {
      setStatus(next);
    },
    faulted: (reason) => {
      setFault(reason);
    },
    recovered: () => {
      setFault(undefined);
    },
    replay: (playback) => {
      setMovePlayback(playback);
    },
    fly: (flights) => {
      setCardFlights(flights);
    },
    playbackDone: () => {
      setMovePlayback(undefined);
    },
  };
  return stream;
}

export { createTableStream, type TableStream };
