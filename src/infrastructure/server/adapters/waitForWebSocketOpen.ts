import type { GameSeatConnectionStatus } from '@ports';

/** Resolves once the socket is open; rejects if it closes or errors first. */
// Boundary: turns the socket's open, error and close events into one promise
// and a status. A failure rejects with an `Error` whose message says which, and
// the status is set to match. Callers: both socket adapters, once per connect.
const waitForWebSocketOpen = (
  socket: WebSocket,
  setStatus: (next: GameSeatConnectionStatus) => void,
): Promise<void> => {
  // Already open: nothing to wait for.
  if (socket.readyState === WebSocket.OPEN) {
    setStatus('open');
    return Promise.resolve();
  }
  // Already closing or closed: the table can never open, so connect fails.
  if (
    socket.readyState === WebSocket.CLOSING ||
    socket.readyState === WebSocket.CLOSED
  ) {
    setStatus('closed');
    return Promise.reject(new Error('WebSocket closed before open.'));
  }

  // WebSocket open is event-driven; a one-shot Promise is the standard bridge.
  // eslint-disable-next-line promise/avoid-new -- no async WebSocket open API
  return new Promise<void>((resolve, reject) => {
    // Whichever event comes first decides; later ones are ignored.
    let settled = false;
    const handlers = {
      onOpen(): void {
        if (settled) {
          return;
        }
        settled = true;
        socket.removeEventListener('open', handlers.onOpen);
        socket.removeEventListener('error', handlers.onError);
        socket.removeEventListener('close', handlers.onClose);
        // The socket opened: the seat may send.
        setStatus('open');
        resolve();
      },
      onError(): void {
        if (settled) {
          return;
        }
        settled = true;
        socket.removeEventListener('open', handlers.onOpen);
        socket.removeEventListener('error', handlers.onError);
        socket.removeEventListener('close', handlers.onClose);
        // The socket failed before it opened: connect rejects.
        setStatus('error');
        reject(new Error('WebSocket failed to open.'));
      },
      onClose(): void {
        if (settled) {
          return;
        }
        settled = true;
        socket.removeEventListener('open', handlers.onOpen);
        socket.removeEventListener('error', handlers.onError);
        socket.removeEventListener('close', handlers.onClose);
        // The socket closed before it opened: connect rejects.
        setStatus('closed');
        reject(new Error('WebSocket closed before open.'));
      },
    };
    socket.addEventListener('open', handlers.onOpen);
    socket.addEventListener('error', handlers.onError);
    socket.addEventListener('close', handlers.onClose);
  });
};

export { waitForWebSocketOpen };
