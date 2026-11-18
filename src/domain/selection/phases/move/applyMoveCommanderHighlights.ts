import type { LegalPlayerChoiceOptionsFor } from '@classicalmoser/prevail-rules/domain';
import type { HighlightDraft } from '../../core/highlightDraft';

/**
 * Lights the commander's move (§4.2): where it stands is picked, and every
 * space it may end on is legal. Called by `computeHighlights`.
 */
export function applyMoveCommanderHighlights(
  draft: HighlightDraft,
  options: LegalPlayerChoiceOptionsFor<'moveCommander'>,
): void {
  const { cells } = draft;
  // The commander's own space shows as picked, so the player sees which piece
  // moves.
  cells[options.startingCoordinate] = 'selected';
  // A commander may go up to four spaces, or stay (§4.2.2, §4.2.6); the rules
  // list where, and each is a click. Staying is listed too, but its space
  // keeps the picked mark: it is still a click, and the player still sees
  // which piece moves.
  for (const coordinate of options.destinations) {
    if (coordinate !== options.startingCoordinate) {
      cells[coordinate] = 'legal';
    }
  }
}
