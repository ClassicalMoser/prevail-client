import { PLAYER_CHOICE_EVENT_TYPE } from '@classicalmoser/prevail-rules/domain';
import type {
  LegalPlayerChoiceOptions,
  PlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '@selection/core/types/seatSelection';
import { canConfirmAssignUnitSupport } from './canConfirmAssignUnitSupport';

/**
 * The unit support event for the draft: each placed unit with the support it
 * fills (§10.4.4). `undefined` when the assignment is not complete. Called by
 * `supportActions.onConfirmAssignUnitSupport`; the Confirm button is enabled
 * by `canConfirmAssignUnitSupport`.
 */
export function buildAssignUnitSupportSubmit(
  options: LegalPlayerChoiceOptions,
  selection: SeatSelection,
): PlayerChoiceEvent | undefined {
  // Nothing is sent until the assignment is maximal (§10.4.5).
  if (
    options.choiceType !== 'assignUnitSupport' ||
    selection.kind !== 'assignUnitSupport' ||
    !canConfirmAssignUnitSupport(selection, options)
  ) {
    return undefined;
  }

  // The assignment as the rules will check it; units left out of it are the
  // ones that rout (§10.4.6).
  return {
    eventType: PLAYER_CHOICE_EVENT_TYPE,
    choiceType: 'assignUnitSupport',
    player: options.assignUnitSupport.player,
    // The draft groups units under the support they fill; the event names one entry per unit.
    assignments: selection.assignments.flatMap((assignment) =>
      assignment.units.map((unit) => ({
        unitSupport: assignment.unitSupport,
        unit,
      })),
    ),
  };
}
