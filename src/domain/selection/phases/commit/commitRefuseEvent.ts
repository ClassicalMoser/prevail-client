import { isCommitmentChoiceType } from '@classicalmoser/prevail-rules/domain';
import type {
  CommitmentChoiceType,
  CommitmentEvent,
  LegalPlayerChoiceOptions,
  LegalPlayerChoiceOptionsFor,
} from '@classicalmoser/prevail-rules/domain';

/**
 * Whether the options are for a commitment. The rules' predicate narrows the
 * choice type; this carries it to the options it belongs to.
 */
function isCommitmentOptions(
  options: LegalPlayerChoiceOptions,
): options is LegalPlayerChoiceOptionsFor<CommitmentChoiceType> {
  return isCommitmentChoiceType(options.choiceType);
}

/** Refuse commit event (`committedCard: 'none'`), if offered. */
export function commitRefuseEvent(
  options: LegalPlayerChoiceOptions | undefined,
): CommitmentEvent | undefined {
  // Called by `choiceGatesMemo` on every choice and by
  // `commitActions.onRefuseCommit`, so absence is the ordinary answer and not a
  // fault: most choices are not commitments, and the rail shows no decline
  // control then.
  if (options === undefined || !isCommitmentOptions(options)) {
    return undefined;
  }

  // Commitment is always optional (§8.3), so the rules list a decline beside
  // the cards; that event is what the decline control sends. `undefined` if
  // none is listed.
  return options.events.find((event) => event.committedCard === 'none');
}
