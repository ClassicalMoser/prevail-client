import { resetStagedSelection, undoStagedSelection } from '../selection';
import type { SeatPlayActionsDeps } from './types';

export function createDraftActions(deps: SeatPlayActionsDeps): {
  onUndo: () => void;
  onResetSelection: () => void;
  onRetryLastChoice: () => void;
  clearRejection: () => void;
} {
  return {
    onUndo: () => {
      deps.submission.release();
      deps.setSelection(
        undoStagedSelection(
          deps.selection(),
          deps.legalOptions(),
          deps.readGameState(),
        ),
      );
    },
    onResetSelection: () => {
      deps.submission.dismiss();
      deps.setSelection(
        resetStagedSelection(deps.legalOptions(), deps.readGameState()),
      );
    },
    onRetryLastChoice: () => {
      const attempt = deps.submission.lastAttempt();
      deps.submission.dismiss();
      if (attempt === undefined) {
        return;
      }
      deps.submit(attempt);
    },
    clearRejection: () => {
      deps.submission.dismiss();
    },
  };
}
