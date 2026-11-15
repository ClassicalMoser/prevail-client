import { coordinateSchema } from '@classicalmoser/prevail-rules/domain';
import type { UnitFacing } from '@classicalmoser/prevail-rules/domain';
import { handleCellClick, handleFacingClick } from '@selection';
import type { SeatPlayActionsDeps } from './types';
import { unlockDraft } from './unlockDraft';

/**
 * The handlers for a click on the board: a cell, or a facing arrow on a cell.
 * Each reads what the click means from `@selection`, stores the next draft, and
 * sends the choice if the click completed it. Owns no state.
 */
export function createBoardActions(deps: SeatPlayActionsDeps): {
  onCellClick: (coordinate: string) => void;
  onFacingClick: (coordinate: string, facing: UnitFacing) => void;
} {
  return {
    onCellClick: (coordinate) => {
      // TODO(wrong): `unlockDraft` clears `pending` before the click is read, and the board is not disabled while a choice is pending, so a second click on a one-click choice passes the `pending` guard in `submitPlayerChoice` and sends the choice twice. Settle by releasing only when the click changes the draft, or by disabling the board while `choicePending`.
      unlockDraft(deps);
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
      deps.setSelection(result.selection);

      // A click that completes the choice (naming a unit, a cell to move to) is
      // sent at once.
      if (result.submit !== undefined) {
        deps.submit(result.submit);
      }
    },
    onFacingClick: (coordinate, facing) => {
      // TODO(wrong): `unlockDraft` clears `pending` before the click is read, and the board is not disabled while a choice is pending, so a second click on a one-click choice passes the `pending` guard in `submitPlayerChoice` and sends the choice twice. Settle by releasing only when the click changes the draft, or by disabling the board while `choicePending`.
      unlockDraft(deps);

      // The arrow places a setup unit or chooses a unit move's ending.
      const result = handleFacingClick({
        coordinate: coordinateSchema.parse(coordinate),
        facing,
        options: deps.legalOptions(),
        selection: deps.selection(),
      });

      // The draft after the arrow; unchanged when the arrow had no use.
      deps.setSelection(result.selection);

      // An arrow on a unit move completes the choice, so it is sent at once.
      if (result.submit !== undefined) {
        deps.submit(result.submit);
      }
    },
  };
}
