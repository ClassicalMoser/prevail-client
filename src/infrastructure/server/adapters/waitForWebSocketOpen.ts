import type { GameSeatConnectionStatus } from '@ports';

/** Resolves once the socket is open; rejects if it closes or errors first. */
const waitForWebSocketOpen = (
  socket: WebSocket,
  setStatus: (next: GameSeatConnectionStatus) => void,
): Promise<void> => {
  if (socket.readyState === WebSocket.OPEN) {
    setStatus('open');
    return Promise.resolve();
  }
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
