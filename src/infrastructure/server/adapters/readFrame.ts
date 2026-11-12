import type { GameSeatStreamFault } from '@ports';
import { unreadableFrameFault } from './unreadableFrameFault';

/**
 * A socket text frame read down to its envelope: what kind of message it is,
 * with its contents still unchecked; or the fault that says why it could not be.
 */
type ReadFrame =
  | { read: true; type: unknown; payload: unknown }
  | { read: false; fault: GameSeatStreamFault };

/** Read a frame down to its envelope. Both table sockets send `{ type, payload }` as JSON. */
function readFrame(raw: string): ReadFrame {
  let json: unknown = undefined;
  try {
    json = JSON.parse(raw);
  } catch {
    // The boundary: a frame that is not JSON becomes a fault the page shows.
    console.error('WS: invalid JSON', raw);
    const notJson: ReadFrame = {
      read: false,
      fault: unreadableFrameFault('a message', 'It is not JSON.'),
    };
    return notJson;
  }
  if (
    json === null ||
    typeof json !== 'object' ||
    !('type' in json) ||
    !('payload' in json)
  ) {
    console.error('WS: envelope missing type/payload', json);
    const noEnvelope: ReadFrame = {
      read: false,
      fault: unreadableFrameFault('a message', 'It has no type and payload.'),
    };
    return noEnvelope;
  }
  const envelope: ReadFrame = {
    read: true,
    type: json.type,
    payload: json.payload,
  };
  return envelope;
}

export { readFrame, type ReadFrame };
