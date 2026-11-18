import {
  isSameUnitInstance,
  isSameUnitSupportKind,
} from '@classicalmoser/prevail-rules/domain';
import type {
  LegalSupportCategory,
  UnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import { filledSupportPlaces } from './filledSupportPlaces';
import type { CellClickResult } from '../../core/types/cellClickResult';
import type { SeatSelection } from '../../core/types/seatSelection';

type SupportSelection = Extract<SeatSelection, { kind: 'assignUnitSupport' }>;

/**
 * Gives the unit a place in the active category, or takes it out if it held one
 * there. A unit holds one place only (§10.4.4), so giving it a new one removes
 * the old. A full category (§10.4.2) refuses another. Called by
 * `handleSupportCellClick`.
 */
export function toggleUnitOnActiveCategory(args: {
  selection: SupportSelection;
  spaceUnit: UnitInstance;
  category: LegalSupportCategory;
}): CellClickResult {
  const { category, selection, spaceUnit } = args;
  const active = selection.activeSupport;

  // Only the active category takes a unit; a click for another leaves the
  // draft.
  if (
    active === undefined ||
    !isSameUnitSupportKind(active, category.unitSupport)
  ) {
    return { selection };
  }

  // A unit may take only one place (§10.4.4), so it is first taken out of
  // whatever place it held.
  const held = selection.assignments.find((assignment) =>
    isSameUnitInstance(assignment.unit, spaceUnit),
  );
  const withoutUnit = selection.assignments.filter(
    (assignment) => !isSameUnitInstance(assignment.unit, spaceUnit),
  );

  // Clicking a unit that already holds this place is how the player takes it
  // back out.
  if (held !== undefined && isSameUnitSupportKind(held.unitSupport, active)) {
    // The draft with the unit out of its place.
    return { selection: { ...selection, assignments: withoutUnit } };
  }

  // A category holds only as many units as its cards give places (§10.4.2);
  // when it is full, the click is refused.
  if (
    filledSupportPlaces(withoutUnit, category.unitSupport) >=
    category.unitSupport.count
  ) {
    return { selection };
  }

  // The unit takes its place at the end of the list, which is the order Undo
  // walks back (see `undoSupport`).
  const assignments = [
    ...withoutUnit,
    { unitSupport: category.unitSupport, unit: spaceUnit },
  ];

  // The draft with the unit given its new place.
  return { selection: { ...selection, assignments } };
}
