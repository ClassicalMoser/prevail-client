import {
  findPositionOfUnit,
  getPlayerUnitsWithPlacementOnBoard,
} from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import { unitKey } from '@gameState';
import type { SeatSelection } from '../../core/types/seatSelection';
import type { HighlightDraft } from '../../core/highlightDraft';
import { supportKind } from './supportKind';

/**
 * Lights the unit support assignment (§10.4.4): units already given a place
 * show as picked; every unit still without one shows as exposed, whichever
 * category is active, since it routs if it gets none; and of those, the ones
 * the active category still has room for show as legal. Called by
 * `computeHighlights`.
 */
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

  // Units are found on the board through the snapshot; without one nothing can
  // be lit.
  if (state === undefined) {
    return;
  }

  const support = options.assignUnitSupport;
  const { cells } = draft;
  // Which support place the player is filling now; its eligible units are the
  // ones to light.
  const activeKind =
    selection.kind === 'assignUnitSupport' &&
    selection.activeSupport !== undefined
      ? supportKind(selection.activeSupport)
      : undefined;

  // Hand cards are not highlighted: the hand sums into categories, so no
  // single card is used. The rail's category buttons carry that state.

  // For the render before `seatSelectionSync` swaps in this choice's draft, the
  // old draft lights nothing.
  if (selection.kind !== 'assignUnitSupport') {
    return;
  }

  // A unit takes only one place (§10.4.4), so a unit already given one is no
  // longer offered to another.
  const covered = new Set(
    selection.assignments.flatMap((assignment) =>
      assignment.units.map(unitKey),
    ),
  );
  // Units given a place show as picked, wherever they stand.
  for (const assignment of selection.assignments) {
    for (const unit of assignment.units) {
      // Unit already off the board: there is no space to mark.
      const placement = findPositionOfUnit(state.boardState, unit);
      if (placement !== undefined) {
        cells[placement.coordinate] = 'selected';
      }
    }
  }

  // Every unit of the rallying player without a place is exposed, so the
  // player sees the whole shortfall whatever category is active.
  for (const { unit, placement } of getPlayerUnitsWithPlacementOnBoard(
    state,
    support.player,
  )) {
    if (!covered.has(unitKey(unit))) {
      cells[placement.coordinate] = 'exposed';
    }
  }

  // The category being filled is the one the rail's buttons made active.
  const activeCategory = support.categories.find(
    (category) => supportKind(category.unitSupport) === activeKind,
  );
  if (activeCategory === undefined) {
    // No category is active, so no unit is offered.
    return;
  }

  // A category whose places are all filled offers nobody more.
  const filled = selection.assignments
    .filter((assignment) => supportKind(assignment.unitSupport) === activeKind)
    .reduce((sum, assignment) => sum + assignment.units.length, 0);
  if (filled >= activeCategory.unitSupport.count) {
    return;
  }

  // Units that match this category (§10.4.4) and are not yet placed show as
  // legal; a place may be left open if no unit matches, but must be filled if
  // one could (§10.4.5).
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
