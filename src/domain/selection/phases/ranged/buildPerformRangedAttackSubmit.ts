import { PLAYER_CHOICE_EVENT_TYPE } from '@classicalmoser/prevail-rules/domain';
import type {
  LegalPlayerChoiceOptions,
  PlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '@selection/core/types/seatSelection';
import { canConfirmPerformRangedAttack } from './canConfirmPerformRangedAttack';

/**
 * The ranged attack event for the draft: the target and the supporters.
 * `undefined` when the draft has no shooter or target. Called by
 * `rangedActions.onConfirmPerformRangedAttack`; the Confirm button is enabled
 * by `canConfirmPerformRangedAttack`.
 */
export function buildPerformRangedAttackSubmit(
  options: LegalPlayerChoiceOptions,
  selection: SeatSelection,
): PlayerChoiceEvent | undefined {
  // A shot needs a shooter and a target (§4.3.11); supporters are optional.
  // Nothing is sent otherwise.
  // TODO(composition): the attacker and target checks repeat `canConfirmPerformRangedAttack` to narrow the types; a type predicate there would let this call it once.
  if (
    options.choiceType !== 'performRangedAttack' ||
    selection.kind !== 'performRangedAttack' ||
    selection.attacker === undefined ||
    selection.target === undefined ||
    !canConfirmPerformRangedAttack(selection)
  ) {
    return undefined;
  }

  // The shot as the rules will check it: the shooter's side, the target, and
  // the supporters whose shots are spent with it (§7.3.4).
  return {
    eventType: PLAYER_CHOICE_EVENT_TYPE,
    choiceType: 'performRangedAttack',
    player: selection.attacker.unit.playerSide,
    targetUnit: selection.target,
    supportingUnits: selection.supporters,
  };
}
