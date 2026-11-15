import type { SeatSelection } from '@selection/core/types/seatSelection';

/**
 * Takes back the unit most recently placed: the last unit of the last category
 * that holds any. Called by `undoStagedSelection`.
 */
export function undoSupport(
  selection: Extract<SeatSelection, { kind: 'assignUnitSupport' }>,
): SeatSelection {
  // With no unit placed, there is nothing to take back, and the draft stays
  // (see the `return` below).
  if (selection.assignments.some((assignment) => assignment.units.length > 0)) {
    // Work on a copy so the draft the seat holds is replaced, not changed.
    const assignments = selection.assignments.map((assignment) => ({
      unitSupport: assignment.unitSupport,
      units: [...assignment.units],
    }));
    // The latest category to hold a unit gives up its last unit.
    for (let i = assignments.length - 1; i >= 0; i -= 1) {
      const entry = assignments[i];
      if (entry !== undefined && entry.units.length > 0) {
        entry.units = entry.units.slice(0, -1);
        break;
      }
    }
    // The draft without that unit; a category left empty is dropped.
    return {
      ...selection,
      assignments: assignments.filter(
        (assignment) => assignment.units.length > 0,
      ),
    };
  }

  // Nothing was placed: the draft is as it was. The rail offers Undo only when
  // `hasStagedUndo` holds, so this is not reached from there.
  return selection;
}
