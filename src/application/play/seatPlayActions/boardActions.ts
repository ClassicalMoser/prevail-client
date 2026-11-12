import { coordinateSchema } from '@classicalmoser/prevail-rules/domain';
import type { UnitFacing } from '@classicalmoser/prevail-rules/domain';
import { handleCellClick, handleFacingClick } from '../selection';
import type { SeatPlayActionsDeps } from './types';
import { unlockDraft } from './unlockDraft';

export function createBoardActions(deps: SeatPlayActionsDeps): {
  onCellClick: (coordinate: string) => void;
  onFacingClick: (coordinate: string, facing: UnitFacing) => void;
} {
  return {
    onCellClick: (coordinate) => {
      unlockDraft(deps);
      const state = deps.gameState();
      if (state === undefined) {
        return;
      }
      const result = handleCellClick({
        // The board names its cells as text; read it as a board coordinate, and throw if it is not one.
        coordinate: coordinateSchema.parse(coordinate),
        options: deps.legalOptions(),
        selection: deps.selection(),
        state,
      });
      deps.setSelection(result.selection);
      if (result.submit !== undefined) {
        deps.submit(result.submit);
      }
    },
    onFacingClick: (coordinate, facing) => {
      unlockDraft(deps);
      const result = handleFacingClick({
        coordinate: coordinateSchema.parse(coordinate),
        facing,
        options: deps.legalOptions(),
        selection: deps.selection(),
      });
      deps.setSelection(result.selection);
      if (result.submit !== undefined) {
        deps.submit(result.submit);
      }
    },
  };
}
