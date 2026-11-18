import type { Coordinate } from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '../../core/types/seatSelection';
import type { HighlightDraft } from '../../core/highlightDraft';

/**
 * Lights the board for the command being issued: the units (or line ends) the
 * next click may pick are legal, and the picks so far are selected. Called by
 * `computeHighlights`, from the draft alone: the legal cells were worked out
 * when the draft was built or last advanced.
 */
export function applyIssueCommandHighlights(
  draft: HighlightDraft,
  selection: SeatSelection,
  clickable: readonly Coordinate[],
): void {
  // For the render before `seatSelectionSync` swaps in this choice's draft, the
  // old draft lights nothing here.
  if (selection.kind !== 'issueCommand') {
    return;
  }
  const { cells } = draft;

  // The units the rules allow the command to reach (§4.3.4), or for a line the
  // ends that name a legal one (§4.3.5).
  for (const coordinate of clickable) {
    cells[coordinate] = 'legal';
  }

  // Units already picked show as chosen; they override legal, so a picked unit
  // does not look pickable again.
  for (const picked of selection.selected) {
    cells[picked.placement.coordinate] = 'selected';
  }

  // The first end of a line shows as chosen while the player looks for the
  // other.
  if (selection.lineStart !== undefined) {
    cells[selection.lineStart.placement.coordinate] = 'selected';
  }
}
