import type {
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import { createSignal } from 'solid-js';
import type { Accessor } from 'solid-js';
import { resetStagedSelection, undoStagedSelection } from '@selection';
import type { SeatSelection } from '@selection';
import { realignSelection } from './realignSelection';

/**
 * The seat's staged draft: the picks the player has made toward the choice
 * owed, before they are sent.
 *
 * One owner holds the signal and every change is a named transition. A module
 * that needs to change the draft is given the transitions it uses, never the
 * signal's setter.
 */
interface SeatDraft {
  /** The picks staged so far for the choice owed. */
  selection: Accessor<SeatSelection>;
  /** A click or button moved the draft on: hold what the selection rules made of it. */
  stage: (next: SeatSelection) => void;
  /** Take back the last staged pick (the rail offers it only when there is one). */
  undo: (
    options: LegalPlayerChoiceOptions | undefined,
    state: GameState | undefined,
  ) => void;
  /** Drop every pick: the choice begins again from its own default draft. */
  restart: (
    options: LegalPlayerChoiceOptions | undefined,
    state: GameState | undefined,
  ) => void;
  /**
   * Repair a draft that is of the wrong kind for the choice owed; the player's
   * picks stand when it fits.
   */
  realign: (
    options: LegalPlayerChoiceOptions | undefined,
    state: GameState | undefined,
  ) => void;
}

/** Build the seat's draft, empty: nothing is staged until a choice is owed. */
function createSeatDraft(): SeatDraft {
  // One signal, one owner. It is created once per `useSeatPlaySession` and
  // lives as long as the seat's page; no setter leaves this function.
  const [selection, setSelection] = createSignal<SeatSelection>(
    resetStagedSelection(),
  );

  // The accessor reads; the transitions below are the only writers.
  const draft: SeatDraft = {
    selection,
    stage: (next) => {
      // The selection rules decided what the click means; the draft holds it.
      setSelection(next);
    },
    undo: (options, state) => {
      // One staged step is taken back, as the choice's own undo defines it.
      setSelection(undoStagedSelection(selection(), options, state));
    },
    restart: (options, state) => {
      // The choice begins again from an empty draft.
      setSelection(resetStagedSelection(options, state));
    },
    realign: (options, state) => {
      const next = realignSelection(options, selection(), state);

      // The draft already fits the choice, so the player's picks stand.
      if (next === 'keep') {
        return;
      }
      // The draft was of another kind; the choice owed gives its own.
      setSelection(next);
    },
  };
  // The seat reads the accessor and calls the transitions; it never holds a
  // setter.
  return draft;
}

export { createSeatDraft, type SeatDraft };
