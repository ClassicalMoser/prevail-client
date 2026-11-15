import type {
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import { retreatDestination } from './retreatDestination';
import type { HighlightDraft } from '@selection/core/highlightDraft';

/**
 * Lights every engaged space the first player may resolve next (§4.4.2); each
 * is a click. Called by `computeHighlights`.
 */
function applyMeleeResolutionHighlights(
  draft: HighlightDraft,
  options: Extract<
    LegalPlayerChoiceOptions,
    { choiceType: 'chooseMeleeResolution' }
  >,
): void {
  // The first player chooses the order of the fights (§4.4.2), so each listed
  // engagement is a legal pick.
  for (const event of options.events) {
    draft.cells[event.space] = 'legal';
  }
}

/**
 * Lights the cell each legal retreat ends on (§9.1.3), so the player picks the
 * retreat by its ending. Called by `computeHighlights`.
 */
function applyRetreatOptionHighlights(
  draft: HighlightDraft,
  options: Extract<
    LegalPlayerChoiceOptions,
    { choiceType: 'chooseRetreatOption' }
  >,
  state?: GameState,
): void {
  // A retreat event is its path alone, so its ending is read off the board;
  // with no snapshot nothing can be lit.
  if (state === undefined) {
    return;
  }
  for (const event of options.events) {
    const destination = retreatDestination(state, event);
    // A path that leaves the board has no cell to light.
    if (destination !== undefined) {
      draft.cells[destination] = 'legal';
    }
  }
}

export { applyMeleeResolutionHighlights, applyRetreatOptionHighlights };
