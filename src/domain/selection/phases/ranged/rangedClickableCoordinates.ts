import { getLegalRangedAttackSupporters } from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  GameState,
  LegalPlayerChoiceOptionsFor,
} from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '../../core/types/seatSelection';

/**
 * The cells the next click of a ranged attack may pick, asked of the rules
 * each time rather than stored in the draft (§4.3.11, §7.3.4): every legal
 * target, so the player may switch, and once a target is chosen, the units
 * that may support the shot at it. Read by `applyRangedHighlights`.
 *
 * @param options - The ranged-attack choice the seat owes
 * @param selection - The seat's draft of the attack
 * @param state - The game
 * @returns The cells to light as legal
 */
function rangedClickableCoordinates(
  options: LegalPlayerChoiceOptionsFor<'performRangedAttack'>,
  selection: Extract<SeatSelection, { kind: 'performRangedAttack' }>,
  state: GameState,
): Coordinate[] {
  const targets = options.targets.map((target) => target.placement.coordinate);
  const { shooter, targetUnit } = selection;

  // No target is chosen yet, so only the targets may be picked.
  if (shooter === undefined || targetUnit === undefined) {
    return targets;
  }

  // With a target chosen, its supporters may be picked as well.
  const supporters = getLegalRangedAttackSupporters(shooter, targetUnit, state);
  return [
    ...targets,
    ...supporters.map((supporter) => supporter.placement.coordinate),
  ];
}

export { rangedClickableCoordinates };
