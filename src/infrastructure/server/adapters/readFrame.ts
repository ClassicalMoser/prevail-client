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
// Boundary: a faulty frame becomes a `streamFault` value and is also logged.
// The `catch` below is the boundary the DESIGN allows, and keeps the reason it
// failed in the fault. Callers: the two `parse*Outbound` functions.
function readFrame(raw: string): ReadFrame {
  let json: unknown = undefined;
  try {
    // The text is read once; every message the contracts define is JSON.
    json = JSON.parse(raw);
  } catch {
    // The boundary: a frame that is not JSON becomes a fault the page shows.
    console.error('WS: invalid JSON', raw);
    const notJson: ReadFrame = {
      read: false,
      fault: unreadableFrameFault('a message', 'It is not JSON.'),
    };

    // The caller gets a fault saying the frame was not JSON.
    return notJson;
  }
  // Both socket contracts wrap every message as `{ type, payload }`.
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

    // The caller gets a fault saying the envelope was incomplete.
    return noEnvelope;
  }
  const envelope: ReadFrame = {
    read: true,
    type: json.type,
    payload: json.payload,
  };

  // The caller gets the type and the still-unchecked payload to validate.
  return envelope;
}

export { readFrame, type ReadFrame };
