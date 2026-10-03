import type {
  Coordinate,
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type {
  CellClickResult,
  SeatSelection,
} from '@application/play/selection/core/types';
import { pickMoveUnit } from './pickMoveUnit';
import { switchOrClearMoveUnit } from './switchOrClearMoveUnit';

/**
 * Cell clicks only pick or switch the moving unit.
 * Destination + facing is chosen via facing arrows on legal cells.
 */
export function handleMoveUnitCellClick(args: {
  coordinate: Coordinate;
  options: Extract<LegalPlayerChoiceOptions, { choiceType: 'moveUnit' }>;
  selection: SeatSelection;
  state: GameState;
}): CellClickResult {
  const { coordinate, options, selection, state } = args;
  const moveSelection: Extract<SeatSelection, { kind: 'moveUnit' }> =
    selection.kind === 'moveUnit'
      ? selection
      : {
          kind: 'moveUnit',
          unit: undefined,
          destinations: [],
        };

  if (moveSelection.unit === undefined) {
    return pickMoveUnit({ coordinate, options, moveSelection, state });
  }
  const switched = switchOrClearMoveUnit({
    coordinate,
    options,
    moveSelection,
    state,
  });
  if (switched !== undefined) {
    return switched;
  }
  return { selection: moveSelection };
}
