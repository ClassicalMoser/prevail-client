import type { SeatSelection } from '../../core/types/seatSelection';

/**
 * Takes back the unit most recently placed, the last in the draft's list. Called by `undoStagedSelection`.
 */
export function undoSupport(
  selection: Extract<SeatSelection, { kind: 'assignUnitSupport' }>,
): SeatSelection {
  // A unit was placed: the latest one gives up its place.
  if (selection.assignments.length > 0) {
    return { ...selection, assignments: selection.assignments.slice(0, -1) };
  }

  // Nothing was placed: the draft is as it was. The rail offers Undo only when
  // `hasStagedUndo` holds, so this is not reached from there.
  return selection;
}
