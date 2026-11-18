import type { LegalPlayerChoiceOptionsFor } from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '../../core/types/seatSelection';

/**
 * The draft when deployment is first owed: nothing placed, and the first unit
 * the rules listed ready to place. Called by `selectionForOptions`.
 */
export function initialSetupSelection(
  options: LegalPlayerChoiceOptionsFor<'setupUnits'>,
): SeatSelection {
  // The player starts with the first listed unit in hand and no unit on the
  // board.
  return {
    kind: 'setup',
    selectedUnit: options.setupUnits.units[0],
    unitPlacements: [],
    awaitingCommander: false,
    commanderCoordinate: undefined,
  };
}
