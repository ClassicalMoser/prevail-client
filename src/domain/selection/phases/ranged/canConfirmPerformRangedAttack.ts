import type { SeatSelection } from '@selection/core/types/seatSelection';

/**
 * Whether Confirm may send the shot: a shooter and a target are staged
 * (§4.3.11). Supporters are optional. Called by `choiceGatesMemo`.
 */
export function canConfirmPerformRangedAttack(
  selection: SeatSelection,
): boolean {
  // Confirm waits for a target; naming supporters is optional (§4.3.11 step 4).
  return (
    selection.kind === 'performRangedAttack' &&
    selection.attacker !== undefined &&
    selection.target !== undefined
  );
}
