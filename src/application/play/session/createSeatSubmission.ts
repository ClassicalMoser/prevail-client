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
  const [pending, setPending] = createSignal(false);
  const [rejection, setRejection] = createSignal<
    FailValidationResult | undefined
  >();
  const [lastAttempt, setLastAttempt] = createSignal<
    PlayerChoiceEvent | undefined
  >();

  const submission: SeatSubmission = {
    pending,
    rejection,
    lastAttempt,
    sent: (choice) => {
      setLastAttempt(choice);
      setRejection(undefined);
      setPending(true);
    },
    refused: (choice, errorReason) => {
      setLastAttempt(choice);
      setPending(false);
      setRejection({ result: false, errorReason });
    },
    rejected: (next) => {
      setRejection(next);
    },
    release: () => {
      setPending(false);
    },
    clearRejection: () => {
      setRejection(undefined);
    },
    dismiss: () => {
      setPending(false);
      setRejection(undefined);
    },
    reset: () => {
      setPending(false);
      setRejection(undefined);
      setLastAttempt(undefined);
    },
  };
  return submission;
}

export { createSeatSubmission, type SeatSubmission };
