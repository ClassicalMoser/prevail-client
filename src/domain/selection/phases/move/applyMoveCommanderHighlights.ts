import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { HighlightDraft } from '@selection/core/highlightDraft';

/**
 * Lights the commander's move (§4.2): where it stands is picked, and every
 * space it may end on is legal. Called by `computeHighlights`.
 */
export function applyMoveCommanderHighlights(
  draft: HighlightDraft,
  options: Extract<LegalPlayerChoiceOptions, { choiceType: 'moveCommander' }>,
): void {
  const { cells } = draft;
  // The commander's own space shows as picked, so the player sees which piece
  // moves. It has no space when the rules found none for it.
  if (options.startingCoordinate !== null) {
    cells[options.startingCoordinate] = 'selected';
  }
  // A commander may go up to four spaces, or stay (§4.2.2, §4.2.6); the rules
  // list where, and each is a click.
  for (const coordinate of options.destinations) {
    cells[coordinate] = 'legal';
  }
}
