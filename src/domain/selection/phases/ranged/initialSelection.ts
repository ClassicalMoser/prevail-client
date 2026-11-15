import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '@selection/core/types/seatSelection';

/**
 * The shooter and its card were settled by earlier choices (§4.3.11 steps 1–2);
 * what is left to stage is the target and the supporters.
 */
export function initialRangedSelection(
  options: Extract<
    LegalPlayerChoiceOptions,
    { choiceType: 'performRangedAttack' }
  >,
): SeatSelection {
  // The shooter is already named, the legal targets are lit, and the player has
  // aimed at nothing yet.
  return {
    kind: 'performRangedAttack',
    attacker: options.shooter,
    target: undefined,
    supporters: [],
    legalUnitCoordinates: options.targets.map(
      (target) => target.placement.coordinate,
    ),
  };
}
