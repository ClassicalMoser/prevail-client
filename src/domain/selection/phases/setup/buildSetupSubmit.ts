import { PLAYER_CHOICE_EVENT_TYPE } from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  LegalPlayerChoiceOptions,
  PlayerChoiceEvent,
  UnitWithPlacement,
} from '@classicalmoser/prevail-rules/domain';
import { cloneDraft } from '@utils';

/**
 * The deployment event: every placement and the commander's cell (§3.5.1,
 * §3.5.3). Built by `handleSetupCellClick` when the click names the commander's
 * cell, which is what completes setup.
 */
export function buildSetupSubmit(
  options: Extract<LegalPlayerChoiceOptions, { choiceType: 'setupUnits' }>,
  placements: UnitWithPlacement[],
  commanderCoordinate: Coordinate,
): PlayerChoiceEvent {
  // The seat sends the whole army at once: placements as staged, commander on
  // the chosen cell.
  // TODO(composition): another `cloneDraft` into the wire; see the TODO(composition) on `legalDestinationsForUnit`.
  // Strip Solid store proxies — Zod on the seat wire rejects non-plain graphs.
  return cloneDraft({
    eventType: PLAYER_CHOICE_EVENT_TYPE,
    choiceType: 'setupUnits' as const,
    player: options.setupUnits.player,
    unitPlacements: placements,
    commanderCoordinate,
  });
}
