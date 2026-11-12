import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '@selection/core/types/seatSelection';

export function initialSetupSelection(
  options: Extract<LegalPlayerChoiceOptions, { choiceType: 'setupUnits' }>,
): SeatSelection {
  return {
    kind: 'setup',
    selectedUnit: options.setupUnits.units[0],
    placements: [],
    awaitingCommander: false,
    commanderCoordinate: undefined,
  };
}
