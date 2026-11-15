import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import { unitKey } from '@gameState';
import type { SeatSelection } from '@selection/core/types/seatSelection';
import { supportKind } from './supportKind';

/**
 * Confirm only when assignment is maximal: every unused support slot has no
 * remaining eligible uncovered unit it could still cover.
 */
export function canConfirmAssignUnitSupport(
  selection: SeatSelection,
  options: LegalPlayerChoiceOptions | undefined,
): boolean {
  // Called by `choiceGatesMemo` for the Confirm button and by
  // `buildAssignUnitSupportSubmit`.
  // Without both a support draft and its options there is nothing to confirm.
  if (
    selection.kind !== 'assignUnitSupport' ||
    options?.choiceType !== 'assignUnitSupport'
  ) {
    return false;
  }

  // Count the places each category has used, and which units already hold one.
  const covered = new Set<string>();
  const usedByKind = new Map<string, number>();
  for (const assignment of selection.assignments) {
    usedByKind.set(
      supportKind(assignment.unitSupport),
      assignment.units.length,
    );
    for (const unit of assignment.units) {
      covered.add(unitKey(unit));
    }
  }

  // "If a place is still open and any uncovered unit could fill it, you must
  // fill it" (§10.4.5): Confirm stays off while one could be.
  for (const category of options.assignUnitSupport.categories) {
    const used = usedByKind.get(supportKind(category.unitSupport)) ?? 0;
    const remaining = category.unitSupport.count - used;
    if (remaining > 0) {
      const canCoverMore = category.eligibleUnits.some(
        (unit) => !covered.has(unitKey(unit)),
      );
      if (canCoverMore) {
        // A place could still be filled, so the assignment is not yet allowed.
        return false;
      }
    }
  }

  // Every place that could be filled is, so the player may confirm; any unit
  // left over routs (§10.4.6).
  return true;
}
