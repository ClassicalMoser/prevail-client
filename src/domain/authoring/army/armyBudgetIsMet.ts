import type { ArmyCompositionStatus } from '@classicalmoser/prevail-rules/domain';

/**
 * True when the army meets every limit of its mode, as the rules measure it
 * (`getArmyCompositionStatus`), and the draft itself has no shape errors.
 */
// Called by `useArmyEditor` to decide whether the army may be saved.
function armyBudgetIsMet(
  status: ArmyCompositionStatus | undefined,
  hasDraft: boolean,
  hasShapeErrors: boolean,
): boolean {
  // Nothing is met before there is a draft and a mode to measure it against,
  // or while the draft is malformed.
  if (status === undefined || !hasDraft || hasShapeErrors) {
    return false;
  }

  // The caller gets whether the army keeps to all four limits (§3.1.3).
  const met =
    status.cost.met &&
    status.morale.met &&
    status.unitTypeCount.met &&
    status.cardsPerInitiative.met;
  return met;
}

export { armyBudgetIsMet };
