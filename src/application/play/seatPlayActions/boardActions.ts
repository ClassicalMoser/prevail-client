import { coordinateSchema } from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  UnitFacing,
} from '@classicalmoser/prevail-rules/domain';
import { handleCellClick, handleFacingClick } from '@selection';
import type { SeatPlayActionsDeps } from './types';

/**
 * The handlers for a click on the board: a cell, or a facing arrow on a cell.
 * Each reads what the click means from `@selection`, stores the next draft, and
 * sends the choice if the click completed it. Owns no state.
 */
export function createBoardActions(deps: SeatPlayActionsDeps): {
  onCellClick: (coordinate: Coordinate) => void;
  onFacingClick: (coordinate: Coordinate, facing: UnitFacing) => void;
} {
  return {
    onCellClick: (coordinate) => {
      const state = deps.gameState();

      // TODO(wrong): a soft guard behind a gate another layer owns. The board draws cells only from a snapshot (`boardCellsMemo`), so no click can arrive without one. A question that should not be asked throws (DESIGN, "Faults and absence"); settle by throwing, naming the missing snapshot.
      if (state === undefined) {
        return;
      }

      // What the click does depends on the choice owed and the draft so far.
      const result = handleCellClick({
        // The board names its cells as text; read it as a board coordinate, and throw if it is not one.
        coordinate: coordinateSchema.parse(coordinate),
        options: deps.legalOptions(),
        selection: deps.selection(),
        state,
      });
      // The draft after the click; unchanged when the click had no use.
      deps.draft.stage(result.selection);

      // A click that completes the choice (naming a unit, a cell to move to) is
      // sent at once.
      if (result.submit !== undefined) {
        deps.submit(result.submit);
      }
    },
    onFacingClick: (coordinate, facing) => {
      // The arrow places a setup unit or chooses a unit move's ending.
      const result = handleFacingClick({
        coordinate: coordinateSchema.parse(coordinate),
        facing,
        options: deps.legalOptions(),
        selection: deps.selection(),
      });

      // The draft after the arrow; unchanged when the arrow had no use.
      deps.draft.stage(result.selection);

      // An arrow on a unit move completes the choice, so it is sent at once.
      if (result.submit !== undefined) {
        deps.submit(result.submit);
      }
    },
  };
}
