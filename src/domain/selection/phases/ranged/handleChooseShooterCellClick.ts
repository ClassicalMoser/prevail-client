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
  const unit = options.rangedAttackers.attackers.find(
    (candidate) => candidate.placement.coordinate === coordinate,
  );
  if (unit === undefined) {
    return { selection };
  }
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
