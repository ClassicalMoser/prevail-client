import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';

/**
 * Whether a choice is a commitment (§8): before a move, a shot or a melee, or
 * a defender's reply. Called by `commitRefuseEvent`, the choice panel, and the
 * hand and hint views, to show the hand as the thing to commit from.
 */
// TODO(composition): the same four names are listed in `commitRefuseEvent`, `itemsForCommit`, `applyCommitCardHighlights`, `computeHighlights` and `choiceListItems`. Settle by one `CommitChoiceType` union with this as its type predicate.
export function isCommitChoiceType(
  choiceType: LegalPlayerChoiceOptions['choiceType'],
): boolean {
  // The four moments the rules let a card be committed (§8.4).
  return (
    choiceType === 'commitToMelee' ||
    choiceType === 'commitToMovement' ||
    choiceType === 'commitToRangedAttack' ||
    choiceType === 'commitToRangedDefense'
  );
}
