import type {
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import { createEffect, createMemo, untrack } from 'solid-js';
import type { Accessor, Setter } from 'solid-js';
import { resetStagedSelection } from '@selection';
import type { SeatSelection } from '@selection';
import type { SeatSubmission } from './createSeatSubmission';

// TODO(composition): `draftAligned` and `needsDraft` are pure decisions about which draft fits which choice, kept in a Solid file with no spec, and they list the same six choice types as `selectionForOptions` in `@selection`. Settle by moving both beside `selectionForOptions`, with a spec, so one table says which choices hold a draft.
/** Whether the staged draft is of the kind the choice owed needs. */
function draftAligned(
  options: LegalPlayerChoiceOptions,
  selection: SeatSelection,
): boolean {
  // Each staged choice has exactly one draft kind; a draft of another kind
  // belongs to a choice that has passed.
  return (
    (options.choiceType === 'moveUnit' && selection.kind === 'moveUnit') ||
    (options.choiceType === 'performRangedAttack' &&
      selection.kind === 'performRangedAttack') ||
    (options.choiceType === 'issueCommand' &&
      selection.kind === 'issueCommand') ||
    (options.choiceType === 'setupUnits' && selection.kind === 'setup') ||
    (options.choiceType === 'chooseRoutDiscard' &&
      selection.kind === 'routDiscard') ||
    (options.choiceType === 'assignUnitSupport' &&
      selection.kind === 'assignUnitSupport')
  );
}

/**
 * Whether this choice is built up over several clicks, so it needs a draft. The
 * rest are one click or one button.
 */
function needsDraft(options: LegalPlayerChoiceOptions): boolean {
  // The choices that stage picks before they send.
  return (
    options.choiceType === 'moveUnit' ||
    options.choiceType === 'performRangedAttack' ||
    options.choiceType === 'issueCommand' ||
    options.choiceType === 'setupUnits' ||
    options.choiceType === 'chooseRoutDiscard' ||
    options.choiceType === 'assignUnitSupport'
  );
}

/** Keep local seat draft in sync when legal options identity / kind drifts. */
export function bindSeatSelection(args: {
  legalOptions: Accessor<LegalPlayerChoiceOptions | undefined>;
  selection: Accessor<SeatSelection>;
  setSelection: Setter<SeatSelection>;
  gameState: Accessor<GameState | undefined>;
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
    // identity: the log's length says how far the round has come.
    const round = args.gameState()?.currentRoundState;
    // The choice, with how far the round has come: a new ask of the same choice
    // is a new identity.
    return `${options.choiceType}:${round?.roundNumber}:${round?.events.length}`;
  });

  // Effect one keeps the staged draft in step with the choice owed: when the
  // player is asked something new, picks made for the old choice are dropped.
  // It is an effect because it writes the selection signal, which a memo may
  // not.
  createEffect((prevIdentity?: string) => {
    const identity = optionsIdentity();

    // The same choice is still owed, so the player's picks stand.
    if (prevIdentity === identity) {
      return identity;
    }

    // `untrack`: the options and state are read to build the fresh draft, but
    // must not re-run this effect, or every edit to the draft would wipe it.
    untrack(() => {
      // The choice the last attempt was for has passed, so it cannot be retried.
      args.submission.reset();
      args.setSelection(
        resetStagedSelection(args.legalOptions(), args.gameState()),
      );
    });

    // Remember which choice this draft was built for.
    return identity;
  });

  // Effect two keeps the draft's kind in step with the choice: it repairs a
  // draft that is of the wrong kind for the options (for the first render
  // after options arrive, before effect one has run).
  // TODO(composition): two effects write `selection`, and this one both reads and writes it, so the order they run in decides the draft. Settle by one pure function of (options, selection) that says the draft to hold, called from one effect, which the TODO above can then spec.
  createEffect(() => {
    const options = args.legalOptions();
    const sel = args.selection();

    // No choice is owed; any draft is left for effect one to clear.
    if (options === undefined) {
      return;
    }

    // A choice that stages picks needs a draft of its own kind.
    if (needsDraft(options) && !draftAligned(options, sel)) {
      args.setSelection(resetStagedSelection(options, args.gameState()));
    }
  });
}
