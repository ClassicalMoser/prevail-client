import type { SeatSelection } from '../core/types/seatSelection';

/** Whether the staged seat selection has something to undo. */
export function hasStagedUndo(selection: SeatSelection): boolean {
  // Called by `choiceGatesMemo`, so the Undo control is offered only when a
  // pick is staged. A command not yet picked for does not count, nor does a
  // default support category.
  switch (selection.kind) {
    case 'setup': {
      // A unit has been set down.
      return selection.unitPlacements.length > 0;
    }
    case 'issueCommands': {
      // A unit, a line, or the start of a line, has been picked.
      return (
        selection.units.length > 0 ||
        selection.lines.length > 0 ||
        selection.lineStart !== undefined
      );
    }
    case 'performRangedAttack': {
      // The shot has a target or a supporter. The shooter was named by an
      // earlier choice and is not undone here.
      return (
        selection.shooter !== undefined ||
        selection.targetUnit !== undefined ||
        selection.supportingUnits.length > 0
      );
    }
    case 'moveUnit': {
      // The unit and path are each one sent choice; only the ride is staged,
      // and the rail flips it directly.
      return false;
    }
    case 'routDiscard': {
      // A card has been picked for the discard.
      return selection.selectedCardIds.length > 0;
    }
    case 'assignUnitSupport': {
      // A unit has been given a place.
      return selection.assignments.length > 0;
    }
    default: {
      // A choice with no staging has nothing to undo.
      return false;
    }
  }
}
