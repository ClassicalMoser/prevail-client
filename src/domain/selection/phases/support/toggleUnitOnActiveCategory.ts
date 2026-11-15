import { isSameUnitInstance } from '@classicalmoser/prevail-rules/domain';
import type {
  LegalPlayerChoiceOptions,
  UnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import type { CellClickResult } from '@selection/core/types/cellClickResult';
import type { SeatSelection } from '@selection/core/types/seatSelection';
import { supportKind } from './supportKind';

type SupportSelection = Extract<SeatSelection, { kind: 'assignUnitSupport' }>;
type SupportCategory = Extract<
  LegalPlayerChoiceOptions,
  { choiceType: 'assignUnitSupport' }
>['assignUnitSupport']['categories'][number];

/**
 * Gives the unit a place in the active category, or takes it out if it held one
 * there. A unit holds one place only (§10.4.4), so giving it a new one removes
 * the old. A full category (§10.4.2) refuses another. Called by
 * `handleSupportCellClick`.
 */
export function toggleUnitOnActiveCategory(args: {
  selection: SupportSelection;
  spaceUnit: UnitInstance;
  category: SupportCategory;
}): CellClickResult {
  const { category, selection, spaceUnit } = args;
  const active = selection.activeSupport;

  // Only the active category takes a unit; a click for another leaves the
  // draft.
  if (
    active === undefined ||
    supportKind(active) !== supportKind(category.unitSupport)
  ) {
    return { selection };
  }

  // A unit may take only one place (§10.4.4), so it is first taken out of
  // whatever place it held.
  const withoutUnit = selection.assignments
    .map((assignment) => ({
      unitSupport: assignment.unitSupport,
      units: assignment.units.filter(
        (unit) => !isSameUnitInstance(unit, spaceUnit),
      ),
    }))
    .filter((assignment) => assignment.units.length > 0);

  // Clicking a unit that already holds this place is how the player takes it
  // back out.
  const wasOnActive =
    selection.assignments
      .find(
        (assignment) =>
          supportKind(assignment.unitSupport) === supportKind(active),
      )
      ?.units.some((unit) => isSameUnitInstance(unit, spaceUnit)) === true;

  if (wasOnActive) {
    // The draft with the unit out of its place.
    return { selection: { ...selection, assignments: withoutUnit } };
  }

  // The units already in this category, without the one being moved.
  const activeAssignment = withoutUnit.find(
    (assignment) =>
      supportKind(assignment.unitSupport) === supportKind(category.unitSupport),
  );

  // A category holds only as many units as its cards give places (§10.4.2);
  // when it is full, the click is refused.
  if ((activeAssignment?.units.length ?? 0) >= category.unitSupport.count) {
    return { selection };
  }

  // The category takes the unit and moves to the end of the list, which is the
  // order Undo walks back (see `undoSupport`).
  const nextActive = {
    unitSupport: category.unitSupport,
    units: [...(activeAssignment?.units ?? []), spaceUnit],
  };
  const assignments = [
    ...withoutUnit.filter(
      (assignment) =>
        supportKind(assignment.unitSupport) !==
        supportKind(category.unitSupport),
    ),
    nextActive,
  ];

  // The draft with the unit given its new place.
  return { selection: { ...selection, assignments } };
}
