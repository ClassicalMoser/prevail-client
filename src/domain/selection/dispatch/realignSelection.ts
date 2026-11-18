import type {
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '../core/types/seatSelection';
import { resetStagedSelection } from './resetStagedSelection';
import { selectionForOptions } from './selectionForOptions';

/**
 * What the seat does with its draft when the choice owed may have changed: the
 * draft to hold in its place, or `'keep'` to leave the player's picks as they
 * are. Pure; called by `createSeatDraft`. It sits in application only because
 * `@selection` exports no way to add it; it reads nothing application owns.
 */
function realignSelection(
  options: LegalPlayerChoiceOptions | undefined,
  selection: SeatSelection,
  state: GameState | undefined,
): SeatSelection | 'keep' {
  // No choice is owed, so there is nothing to realign to; the draft is left for
  // the transition that clears it when the choice passes.
  if (options === undefined) {
    return 'keep';
  }

  // The kind of draft this choice stages; `idle` for a choice that needs none
  // (one click or one button), which holds no draft to repair.
  const wanted = selectionForOptions(options).kind;
  if (wanted === 'idle') {
    return 'keep';
  }

  // A draft of the kind the choice needs holds the player's picks, so it stands.
  if (selection.kind === wanted) {
    return 'keep';
  }

  // A draft of another kind belongs to a choice that has passed; the choice
  // owed starts from its own default draft.
  return resetStagedSelection(options, state);
}

export { realignSelection };
