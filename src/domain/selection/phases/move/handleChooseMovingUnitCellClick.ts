import { PLAYER_CHOICE_EVENT_TYPE } from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import { cloneDraft } from '@utils';
import type { CellClickResult } from '@selection/core/types/cellClickResult';
import type { SeatSelection } from '@selection/core/types/seatSelection';

/**
 * Clicking an ordered unit names it as the next to move (§4.3.10 step 1).
 * Its card (step 2) and its path (step 3) are separate choices that follow.
 */
export function handleChooseMovingUnitCellClick(args: {
  coordinate: Coordinate;
  options: Extract<
    LegalPlayerChoiceOptions,
    { choiceType: 'chooseMovingUnit' }
  >;
  selection: SeatSelection;
}): CellClickResult {
  const { coordinate, options, selection } = args;
  const unit = options.moveUnits.units.find(
    (candidate) => candidate.placement.coordinate === coordinate,
  );
  if (unit === undefined) {
    return { selection };
  }
  return {
    selection,
    submit: {
      eventType: PLAYER_CHOICE_EVENT_TYPE,
      choiceType: 'chooseMovingUnit',
      player: options.moveUnits.player,
      unit: cloneDraft(unit),
    },
  };
}
