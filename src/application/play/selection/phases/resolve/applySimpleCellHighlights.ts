import type {
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import { retreatDestination } from './retreatDestination';
import type { HighlightDraft } from '@application/play/selection/core/highlightDraft';

function applyMeleeResolutionHighlights(
  draft: HighlightDraft,
  options: Extract<
    LegalPlayerChoiceOptions,
    { choiceType: 'chooseMeleeResolution' }
  >,
): void {
  for (const event of options.events) {
    draft.cells[event.space] = 'legal';
  }
}

function applyRetreatOptionHighlights(
  draft: HighlightDraft,
  options: Extract<
    LegalPlayerChoiceOptions,
    { choiceType: 'chooseRetreatOption' }
  >,
  state?: GameState,
): void {
  if (state === undefined) {
    return;
  }
  for (const event of options.events) {
    const destination = retreatDestination(state, event);
    if (destination !== undefined) {
      draft.cells[destination] = 'legal';
    }
  }
}

export { applyMeleeResolutionHighlights, applyRetreatOptionHighlights };
