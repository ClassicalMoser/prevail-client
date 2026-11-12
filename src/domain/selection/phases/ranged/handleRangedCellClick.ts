import type {
  Coordinate,
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type { CellClickResult } from '@selection/core/types/cellClickResult';
import type { SeatSelection } from '@selection/core/types/seatSelection';
import { pickRangedTarget } from './pickRangedTarget';
import { switchRangedTargetOrToggleSupporter } from './toggleRangedSupporter';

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
  if (selection.target === undefined) {
    return pickRangedTarget({ coordinate, options, selection, state });
  }
  return switchRangedTargetOrToggleSupporter({
    coordinate,
    options,
    selection,
    state,
  });
}
