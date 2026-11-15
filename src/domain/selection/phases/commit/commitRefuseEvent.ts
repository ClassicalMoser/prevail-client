import type {
  LegalPlayerChoiceOptions,
  PlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import { isCommitChoiceType } from './isCommitChoiceType';

/** Refuse commit event (`committedCard: null`), if offered. */
export function commitRefuseEvent(
  options: LegalPlayerChoiceOptions | undefined,
): PlayerChoiceEvent | undefined {
  // Called by `choiceGatesMemo` on every choice and by
  // `commitActions.onRefuseCommit`, so absence is the ordinary answer and not a
  // fault: most choices are not commitments, and the rail shows no decline
  // control then.
  if (options === undefined || !isCommitChoiceType(options.choiceType)) {
    return undefined;
  }

  // TODO(composition): the four commit types are listed again only because `isCommitChoiceType` returns a boolean and does not narrow. Settle by making it a type predicate, which removes this block.
  if (
    options.choiceType !== 'commitToMelee' &&
    options.choiceType !== 'commitToMovement' &&
    options.choiceType !== 'commitToRangedAttack' &&
    options.choiceType !== 'commitToRangedDefense'
  ) {
    return undefined;
  }
  // Commitment is always optional (§8.3), so the rules list a decline beside
  // the cards; that event is what the decline control sends. `undefined` if
  // none is listed.
  return options.events.find((event) => event.committedCard === null);
}
