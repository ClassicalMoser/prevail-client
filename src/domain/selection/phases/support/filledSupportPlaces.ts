import { isSameUnitSupportKind } from '@classicalmoser/prevail-rules/domain';
import type {
  UnitSupport,
  UnitSupportAssignment,
} from '@classicalmoser/prevail-rules/domain';

/**
 * How many places of one unit support the draft has filled (§10.4.2), counted
 * by the rules' notion of the same kind of support. Read by
 * `applySupportHighlights`, `toggleUnitOnActiveCategory` and the rail's
 * support buttons.
 *
 * @param assignments - The draft's placed units, each with its support
 * @param unitSupport - The support whose places are counted
 * @returns The number of units placed under it
 */
function filledSupportPlaces(
  assignments: readonly UnitSupportAssignment[],
  unitSupport: UnitSupport,
): number {
  const filled = assignments.filter((assignment) =>
    isSameUnitSupportKind(assignment.unitSupport, unitSupport),
  ).length;

  // The caller gets how many of the support's places are taken.
  return filled;
}

export { filledSupportPlaces };
