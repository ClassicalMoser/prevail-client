import { PLAYER_CHOICE_EVENT_TYPE } from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import { cloneDraft } from '@utils';
import type { CellClickResult } from '@selection/core/types/cellClickResult';
import type { SeatSelection } from '@selection/core/types/seatSelection';

/**
 * Clicking an ordered unit names it as the next shooter (§4.3.11 step 1).
 * Its card and its target are separate choices that follow.
 */
export function handleChooseShooterCellClick(args: {
  coordinate: Coordinate;
  options: Extract<LegalPlayerChoiceOptions, { choiceType: 'chooseShooter' }>;
  selection: SeatSelection;
}): CellClickResult {
  const { coordinate, options, selection } = args;
  // Only an ordered unit that can shoot is a shooter to name (§4.3.11 step 1).
  const unit = options.rangedAttackers.attackers.find(
    (candidate) => candidate.placement.coordinate === coordinate,
  );
  if (unit === undefined) {
    // The cell holds no unit that may shoot now; the draft stays.
    return { selection };
  }

  // Naming the shooter is the whole choice, so the click sends it; the card and
  // target come as later choices.
  // TODO(composition): `cloneDraft(unit)` is one more unwrap before the wire; see the TODO(composition) on `legalDestinationsForUnit`.
  return {
    selection,
    submit: {
      eventType: PLAYER_CHOICE_EVENT_TYPE,
      choiceType: 'chooseShooter',
      player: options.rangedAttackers.player,
      unit: cloneDraft(unit),
    },
  };
}
