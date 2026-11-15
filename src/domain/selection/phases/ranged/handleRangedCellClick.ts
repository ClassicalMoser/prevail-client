import type {
  Coordinate,
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type { CellClickResult } from '@selection/core/types/cellClickResult';
import type { SeatSelection } from '@selection/core/types/seatSelection';
import { pickRangedTarget } from './pickRangedTarget';
import { switchRangedTargetOrToggleSupporter } from './toggleRangedSupporter';

/**
 * A click on a board cell while aiming a shot. With no target yet, a click
 * picks one; with a target, a click picks another or toggles a supporter.
 * Called by `handleCellClick`.
 */
export function handleRangedCellClick(args: {
  coordinate: Coordinate;
  options: Extract<
    LegalPlayerChoiceOptions,
    { choiceType: 'performRangedAttack' }
  >;
  selection: SeatSelection;
  state: GameState;
}): CellClickResult {
  const { coordinate, options, selection, state } = args;
  // The draft is not an aim, so the click has no use.
  if (selection.kind !== 'performRangedAttack') {
    return { selection };
  }

  // The shooter was named before; its own cell is not a target.
  if (
    selection.attacker === undefined ||
    selection.attacker.placement.coordinate === coordinate
  ) {
    return { selection };
  }
  // No target yet: the click is the target (§4.3.11 step 3).
  if (selection.target === undefined) {
    return pickRangedTarget({ coordinate, options, selection, state });
  }

  // A target is chosen: the click changes the target, or names or releases a
  // supporter (§4.3.11 step 4).
  return switchRangedTargetOrToggleSupporter({
    coordinate,
    options,
    selection,
    state,
  });
}
