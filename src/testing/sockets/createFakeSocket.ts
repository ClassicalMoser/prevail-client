import type { GameSeatConnectionStatus } from '@ports';

/**
 * The part of a socket connection both table sockets share, played by the
 * test instead of a server. The test pushes what the server would send
 * (`emit`) and how the socket changes (`setStatus`, `setOpen`), and reads back
 * what the client asked for.
 */
interface FakeSocket<Outbound> {
  /** Listen for server messages; the return value stops listening. */
  subscribe: (listener: (message: Outbound) => void) => () => void;
  /** Listen for status changes; the return value stops listening. */
  subscribeStatus: (
    listener: (status: GameSeatConnectionStatus) => void,
  ) => () => void;
  /** The client asks for the game's snapshot; false if the socket is shut. */
  requestGameSnapshot: () => boolean;
  /** The client closes the connection. */
  close: () => void;
  /** The server sends a message to every current subscriber. */
  emit: (message: Outbound) => void;
  /** The socket's status changes. */
  setStatus: (status: GameSeatConnectionStatus) => void;
  /** Whether a send can go out. A socket that is not open refuses every send. */
  setOpen: (open: boolean) => void;
  /** True while sends can go out. */
  isOpen: () => boolean;
  /** How many snapshots the client asked for. */
  snapshotRequests: () => number;
  /** Whether the client closed this connection. */
  closed: () => boolean;
}

/** Build a fake socket, open, with nobody subscribed and nothing asked. */
function createFakeSocket<Outbound>(): FakeSocket<Outbound> {
  // The subscribers a real socket would deliver server messages and status
  // changes to.
  const listeners = new Set<(message: Outbound) => void>();
  const statusListeners = new Set<(status: GameSeatConnectionStatus) => void>();

  // What the client has done to the socket, for the test to read back.
  const state = { open: true, closed: false, snapshotRequests: 0 };

  const socket: FakeSocket<Outbound> = {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    subscribeStatus: (listener) => {
      statusListeners.add(listener);
      return () => {
        statusListeners.delete(listener);
      };
    },
    requestGameSnapshot: () => {
      // A closed or refusing socket cannot carry the request.
      if (!state.open || state.closed) {
        return false;
      }
      state.snapshotRequests += 1;
      return true;
    },
    close: () => {
      // A closed connection stays shut and refuses every later send.
      state.closed = true;
      state.open = false;
    },
    emit: (message) => {
      // The server's message reaches every client listener, as a frame would.
      for (const listener of listeners) {
        listener(message);
      }
    },
    setStatus: (status) => {
      for (const listener of statusListeners) {
        listener(status);
      }
    },
    setOpen: (open) => {
      state.open = open;
    },
    isOpen: () => state.open && !state.closed,
    snapshotRequests: () => state.snapshotRequests,
    closed: () => state.closed,
  };
  // The caller gets a socket that is open, with nothing yet sent or asked.
  return socket;
}

export { createFakeSocket, type FakeSocket };
