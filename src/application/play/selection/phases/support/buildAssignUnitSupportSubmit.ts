import { PLAYER_CHOICE_EVENT_TYPE } from '@classicalmoser/prevail-rules/domain';
import type {
  LegalPlayerChoiceOptions,
  PlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '@application/play/selection/core/types';
import { canConfirmAssignUnitSupport } from './canConfirmAssignUnitSupport';

export function buildAssignUnitSupportSubmit(
  options: LegalPlayerChoiceOptions,
  selection: SeatSelection,
): PlayerChoiceEvent | undefined {
  if (
    options.choiceType !== 'assignUnitSupport' ||
    selection.kind !== 'assignUnitSupport' ||
    !canConfirmAssignUnitSupport(selection, options)
  ) {
    return undefined;
  }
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
