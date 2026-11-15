import type { PlayerChoiceEvent } from '@classicalmoser/prevail-rules/domain';
import { createSignal } from 'solid-js';
import type { Accessor } from 'solid-js';

/** The socket's way of sending a choice; `false` when the frame did not go out. */
type SendChoice = (choice: PlayerChoiceEvent) => boolean;

/**
 * The seat's send function: the one thing that can put a choice on the open
 * socket, present only while a socket is open.
 *
 * One owner holds the signal and the socket session reports through two named
 * transitions, so no setter leaves this function.
 */
interface SeatSend {
  /** The open socket's send; `undefined` while not connected. */
  send: Accessor<SendChoice | undefined>;
  /** The socket opened: choices may be sent through this function. */
  ready: (send: SendChoice) => void;
  /** The socket is gone, or not open yet: there is nothing to send through. */
  lost: () => void;
}

/** Build the seat's send, empty: no socket is open. */
function createSeatSend(): SeatSend {
  // The function is held in a signal; it is wrapped when stored so the signal
  // keeps it and does not call it.
  const [send, setSend] = createSignal<SendChoice | undefined>();

  // The accessor reads; the transitions below are the only writers.
  return {
    send,
    ready: (next) => {
      // The seat may send now.
      setSend(() => next);
    },
    lost: () => {
      // No send function remains for a closed or not yet open socket.
      setSend(undefined);
    },
  };
}

export { createSeatSend, type SeatSend };
