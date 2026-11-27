import { PLAYER_CHOICE_EVENT_TYPE } from '@classicalmoser/prevail-rules/domain';
import type {
  LegalPlayerChoiceOptions,
  PlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '../../core/types/seatSelection';

/**
 * The ranged attack event for the draft: the target and the supporters.
 * `undefined` when the draft has no shooter or target. Whether the shot is
 * legal is the rules' to say (`rulesAccept`). Called by
 * `rangedActions.onConfirmPerformRangedAttack` and `choiceGatesMemo`.
 */
export function buildPerformRangedAttackSubmit(
  options: LegalPlayerChoiceOptions,
  selection: SeatSelection,
): PlayerChoiceEvent | undefined {
  // A shot needs a shooter and a target (§4.3.11); supporters are optional.
  // Nothing is sent otherwise.
  if (
    options.choiceType !== 'performRangedAttack' ||
    selection.kind !== 'performRangedAttack' ||
    selection.shooter === undefined ||
    selection.targetUnit === undefined
  ) {
    return undefined;
  }

  // The shot as the rules will check it: the shooter's side, the target, and
  // the supporters whose shots are spent with it (§7.3.4), each named by who
  // it is.
  return {
    eventType: PLAYER_CHOICE_EVENT_TYPE,
    choiceType: 'performRangedAttack',
    player: selection.shooter.unit.playerSide,
    targetUnit: selection.targetUnit.unit,
    supportingUnits: selection.supportingUnits.map((entry) => entry.unit),
  };
}
