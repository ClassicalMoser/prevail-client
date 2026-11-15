import {
  buildDoneIssuingSubmit,
  buildIssueCommandSubmit,
  issueCommandLabels,
  selectIssueCommand,
} from '@selection';
import type { SeatPlayActionsDeps } from './types';
import { unlockDraft } from './unlockDraft';

/**
 * The handlers for issuing a command (§4.3.1): pick which offered command to
 * fill in, send the staged order, or stop issuing. Owns no state.
 */
export function createIssueCommandActions(deps: SeatPlayActionsDeps): {
  onSelectIssueCommand: (index: number) => void;
  onConfirmIssueCommand: () => void;
  onDoneIssuingCommands: () => void;
} {
  return {
    onSelectIssueCommand: (index) => {
      // TODO(wrong): `unlockDraft` clears `pending` before the click is read, and the board is not disabled while a choice is pending, so a second click on a one-click choice passes the `pending` guard in `submitPlayerChoice` and sends the choice twice. Settle by releasing only when the click changes the draft, or by disabling the board while `choicePending`.
      unlockDraft(deps);
      const options = deps.legalOptions();
      const state = deps.gameState();

      // TODO(wrong): a soft guard behind a gate another layer owns. The command buttons are drawn from `issueCommandLabels`, which is empty without options and a snapshot. Settle by throwing, naming what was missing.
      if (options === undefined || state === undefined) {
        return;
      }

      // The button names its command by place in the offer.
      const entry = issueCommandLabels(options)[index];

      // TODO(wrong): same gate. An index with no command is a button the rail did not draw from this offer.
      if (entry === undefined) {
        return;
      }

      // The player starts filling in this command, with its eligible units lit
      // (§4.3.4).
      deps.setSelection(selectIssueCommand(options, entry.command, state));
    },
    onConfirmIssueCommand: () => {
      const options = deps.legalOptions();

      // TODO(wrong): a soft guard behind the gate `canConfirmIssue` (`choiceGatesMemo`), which enables Confirm only for a ready draft under issue-command options. Settle by throwing.
      if (options === undefined) {
        return;
      }

      // The order as the draft stages it; `undefined` unless it is ready
      // (§4.3.2).
      const event = buildIssueCommandSubmit(options, deps.selection());

      // TODO(wrong): same gate; a Confirm that reaches here with an unready draft was enabled wrongly.
      if (event !== undefined) {
        deps.submit(event);
      }
    },
    onDoneIssuingCommands: () => {
      // Stopping is optional while orders remain (§4.3.2, §4.3.3) and forced
      // when none can be given.
      const event = buildDoneIssuingSubmit(deps.legalOptions());

      // TODO(wrong): a soft second guard behind the gate `canDoneIssuing` (`choiceGatesMemo`). Settle by throwing.
      if (event !== undefined) {
        deps.submit(event);
      }
    },
  };
}
