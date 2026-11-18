import type {
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import { createEffect, createMemo, untrack } from 'solid-js';
import type { Accessor } from 'solid-js';
import type { SeatDraft } from './createSeatDraft';
import type { SeatSubmission } from './createSeatSubmission';

/** Keep local seat draft in sync when legal options identity / kind drifts. */
export function bindSeatSelection(args: {
  legalOptions: Accessor<LegalPlayerChoiceOptions | undefined>;
  gameState: Accessor<GameState | undefined>;
  /** How many events the table has folded; see `TableStream.folds`. */
  folds: Accessor<number>;
  draft: Pick<SeatDraft, 'selection' | 'restart' | 'realign'>;
  submission: Pick<SeatSubmission, 'reset'>;
}): void {
  // A memo: it is a value derived from the options, and the effect below only
  // needs to run when that value changes, not whenever the options object is
  // rebuilt with the same contents.
  const optionsIdentity = createMemo(() => {
    const options = args.legalOptions();

    // No choice is owed, so the identity says so.
    if (options === undefined) {
      return 'none';
    }
    // The same choice can be asked twice running, so the choice alone is not an
    // identity: the table's count of folded events says how far play has come.
    // A snapshot folds nothing, so it keeps a draft for the same ask.
    // The choice, with how far play has come: a new ask of the same choice is
    // a new identity.
    return `${options.choiceType}:${args.folds()}`;
  });

  // One effect keeps the staged draft in step with the choice owed. It is an
  // effect because it changes the draft signal, which a memo may not. It reads
  // the draft, so a draft of the wrong kind is repaired as soon as it is held.
  createEffect((prevIdentity?: string) => {
    const identity = optionsIdentity();
    // Read here so the effect runs again whenever the draft changes.
    args.draft.selection();

    // `untrack`: the options and state are read to build the draft, but must
    // not re-run this effect, or every edit to the draft would wipe it.
    untrack(() => {
      // The player is asked something new: the choice the last attempt was for
      // has passed, so it cannot be retried, and picks made for the old choice
      // are dropped.
      if (prevIdentity !== identity) {
        args.submission.reset();
        args.draft.restart(args.legalOptions(), args.gameState());
        return;
      }

      // The same choice is still owed: the player's picks stand unless the
      // draft is of the wrong kind for it (the first render after options
      // arrive).
      args.draft.realign(args.legalOptions(), args.gameState());
    });

    // Remember which choice this draft was built for.
    return identity;
  });
}
