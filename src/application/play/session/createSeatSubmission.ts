import type {
  FailValidationResult,
  PlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import { createSignal } from 'solid-js';
import type { Accessor } from 'solid-js';

/**
 * The seat's choice in flight: whether it waits for the server, why the last
 * one did not land, and what that last one was so the player can retry it.
 *
 * These three always change together, so they have one owner and every change
 * is a named transition. A module that needs to change them is given the
 * transitions it uses, never the signals' setters.
 */
interface SeatSubmission {
  /** A choice is on the wire; the seat waits for the server's answer. */
  pending: Accessor<boolean>;
  /** Why the last choice did not land, from the server or from this seat. */
  rejection: Accessor<FailValidationResult | undefined>;
  /** The last choice sent or refused, kept so the player can retry it. */
  lastAttempt: Accessor<PlayerChoiceEvent | undefined>;
  /** The choice left the seat: remember it and wait for the answer. */
  sent: (choice: PlayerChoiceEvent) => void;
  /**
   * The choice never reached the server (it failed the local schema, or the
   * socket could not send). Remember it so the player can retry, and say why.
   */
  refused: (choice: PlayerChoiceEvent, errorReason: string) => void;
  /** The server rejected the choice. The draft stays for the player to fix. */
  rejected: (rejection: FailValidationResult) => void;
  /** Stop waiting: an answer arrived, or the player went back to the draft. */
  release: () => void;
  /** A readable snapshot arrived, so a rejection shown before it is stale. */
  clearRejection: () => void;
  /** The player dismissed the rejection or started over: stop waiting and clear it. */
  dismiss: () => void;
  /** Forget the attempt entirely: a new game, or the choice it was for has passed. */
  reset: () => void;
}

/** Build the seat's submission state, empty: nothing sent, nothing rejected. */
function createSeatSubmission(): SeatSubmission {
  // Three signals, one owner. They are created once per `useSeatPlaySession`
  // and live as long as the seat's page; `reset` (a new game, or a choice that
  // has passed) is the only thing that empties them. No setter leaves this
  // function.
  const [pending, setPending] = createSignal(false);
  const [rejection, setRejection] = createSignal<
    FailValidationResult | undefined
  >();
  const [lastAttempt, setLastAttempt] = createSignal<
    PlayerChoiceEvent | undefined
  >();

  // The accessors read; the transitions below are the only writers.
  const submission: SeatSubmission = {
    pending,
    rejection,
    lastAttempt,
    sent: (choice) => {
      // The seat now waits on the server, and an old rejection no longer
      // applies to what is on the wire.
      setLastAttempt(choice);
      setRejection(undefined);
      setPending(true);
    },
    refused: (choice, errorReason) => {
      // Nothing is on the wire, so the seat does not wait; the player is told
      // why and may retry.
      setLastAttempt(choice);
      setPending(false);
      setRejection({ result: false, errorReason });
    },
    rejected: (next) => {
      // The draft stays untouched so the player can fix it; only the notice is
      // set.
      setRejection(next);
    },
    release: () => {
      // The seat may act again, but the rejection and last attempt stay for
      // Retry.
      setPending(false);
    },
    clearRejection: () => {
      // A readable snapshot arrived, so a notice shown before it is out of
      // date.
      setRejection(undefined);
    },
    dismiss: () => {
      // The player is done with the notice; the last attempt stays for Retry.
      setPending(false);
      setRejection(undefined);
    },
    reset: () => {
      // The attempt belongs to a game or choice that has passed, so it cannot
      // be retried.
      setPending(false);
      setRejection(undefined);
      setLastAttempt(undefined);
    },
  };
  // The seat reads the accessors and calls the transitions; it never holds a
  // setter.
  return submission;
}

export { createSeatSubmission, type SeatSubmission };
