import { resetStagedSelection, undoStagedSelection } from '@selection';
import type { SeatPlayActionsDeps } from './types';

/**
 * The handlers for the draft and the rejection: Undo, start again, retry, and
 * dismiss the notice. Owns no state; each calls a named `submission` transition
 * or sets the draft.
 */
export function createDraftActions(deps: SeatPlayActionsDeps): {
  onUndo: () => void;
  onResetSelection: () => void;
  onRetryLastChoice: () => void;
  clearRejection: () => void;
} {
  return {
    onUndo: () => {
      // Going back to the draft stops the seat waiting on the last choice.
      deps.submission.release();

      // One staged step is taken back; the rail offers Undo only when
      // `hasStagedUndo` holds.
      deps.setSelection(
        undoStagedSelection(
          deps.selection(),
          deps.legalOptions(),
          deps.gameState(),
        ),
      );
    },
    onResetSelection: () => {
      // Starting over also drops the rejection, since it was about the draft
      // being abandoned.
      deps.submission.dismiss();

      // The choice begins again from an empty draft.
      deps.setSelection(
        resetStagedSelection(deps.legalOptions(), deps.gameState()),
      );
    },
    onRetryLastChoice: () => {
      // The last choice sent or refused is read before the rejection is
      // cleared.
      const attempt = deps.submission.lastAttempt();
      deps.submission.dismiss();

      // The rail offers Retry only when `canRetry` holds, so a missing attempt
      // is a click that arrived late; there is nothing to send.
      if (attempt === undefined) {
        return;
      }

      // The same event goes again, after the same local check.
      deps.submit(attempt);
    },
    clearRejection: () => {
      // The player dismissed the notice, so the seat stops waiting too.
      deps.submission.dismiss();
    },
  };
}
