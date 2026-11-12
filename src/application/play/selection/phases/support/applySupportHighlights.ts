import { findPositionOfUnit } from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import { unitKey } from '@application/play/selection/core';
import type { SeatSelection } from '@application/play/selection/core/types';
import type { HighlightDraft } from '@application/play/selection/core/highlightDraft';
import { supportKind } from './supportKind';

export function applySupportHighlights(
  draft: HighlightDraft,
  source: {
    options: Extract<
      LegalPlayerChoiceOptions,
      { choiceType: 'assignUnitSupport' }
    >;
    selection: SeatSelection;
    state: GameState | undefined;
  },
): void {
  const { options, selection, state } = source;
  if (state === undefined) {
    return;
  }

  const support = options.assignUnitSupport;
  const { cells } = draft;
  const activeKind =
    selection.kind === 'assignUnitSupport' &&
    selection.activeSupport !== undefined
      ? supportKind(selection.activeSupport)
      : undefined;

  // Hand cards are not highlighted: the hand sums into categories, so no
  // single card is used. The rail's category buttons carry that state.

  if (selection.kind !== 'assignUnitSupport') {
    return;
  }

  const covered = new Set(
    selection.assignments.flatMap((assignment) =>
      assignment.units.map(unitKey),
    ),
  );
  for (const assignment of selection.assignments) {
    for (const unit of assignment.units) {
      // Unit already off the board: there is no space to mark.
      const placement = findPositionOfUnit(state.boardState, unit);
      if (placement !== undefined) {
        cells[placement.coordinate] = 'selected';
      }
    }
  }

  const activeCategory = support.categories.find(
    (category) => supportKind(category.unitSupport) === activeKind,
  );
  if (activeCategory === undefined) {
    return;
  }
  for (const unit of activeCategory.eligibleUnits) {
    if (!covered.has(unitKey(unit))) {
      // Unit already off the board: there is no space to mark.
      const placement = findPositionOfUnit(state.boardState, unit);
      if (placement !== undefined) {
        cells[placement.coordinate] = 'legal';
      }
    }
  }
}
