import type { TableConnectionStatus } from '@ports';

// TODO(composition): a pure word list with no state or port, so it belongs in `@labels` beside the other player-facing words, not in application. Settle by moving it there; `PlayHeader` is the only reader.
/**
 * The words for each socket state, in the order a connection goes through them.
 */
const STATUS_LABELS: Record<TableConnectionStatus, string> = {
  connecting: 'Connecting',
  open: 'Connected',
  closed: 'Disconnected',
  refused: 'Refused by the server',
  error: 'Connection error',
};

/** Player-facing seat stream status. Never show the raw status key. */
function connectionStatusLabel(status: TableConnectionStatus): string {
  // The header shows the player a word, never the raw state key.
  const label = STATUS_LABELS[status];
  return label;
}

export { connectionStatusLabel };
