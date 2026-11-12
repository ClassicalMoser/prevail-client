import type { SeatSelection } from '@selection/core/types/seatSelection';

export function canConfirmPerformRangedAttack(
  selection: SeatSelection,
): boolean {
  return (
    selection.kind === 'performRangedAttack' &&
    selection.attacker !== undefined &&
    selection.target !== undefined
  );
}
