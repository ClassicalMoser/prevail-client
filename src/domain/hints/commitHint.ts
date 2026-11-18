import { isCommitmentChoiceType } from '@classicalmoser/prevail-rules/domain';
import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';

/**
 * Copy for a commit choice, or undefined when the seat is not committing.
 * It leads with what the card is for ("Enemy Velites at C-2 is shooting your
 * Legion at B-3") when the state names it, then says what to do.
 * Read by `presentCommitChoice`, which passes the subject from `commitSubjectFromState`.
 */
function commitHint(
  options: LegalPlayerChoiceOptions | undefined,
  subject?: string,
): string | undefined {
  // Not a commitment (§8): another choice's hint speaks.
  if (options === undefined || !isCommitmentChoiceType(options.choiceType)) {
    return undefined;
  }

  // The moment the card is lent to (§8.4): a ranged attack unless it is a
  // melee or a movement. Both ranged commits read the same.
  let phase = 'ranged attack';
  if (options.choiceType === 'commitToMelee') {
    phase = 'melee';
  } else if (options.choiceType === 'commitToMovement') {
    phase = 'movement';
  }

  // Only highlighted cards can be committed: those naming a stat the moment
  // accepts (§8.4); the player is told to pick from them.
  const instruction = `Commit a highlighted hand card to ${phase}.`;
  const hint =
    subject === undefined ? instruction : `${subject}. ${instruction}`;
  // The caller gets what the card is for, when known, then what to do.
  return hint;
}

export { commitHint };
