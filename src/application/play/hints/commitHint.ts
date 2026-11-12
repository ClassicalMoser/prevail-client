import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import { isCommitChoiceType } from '../selection';

/**
 * Copy for a commit choice, or undefined when the seat is not committing.
 * It leads with what the card is for ("Enemy Velites at C-2 is shooting your
 * Legion at B-3") when the state names it, then says what to do.
 */
function commitHint(
  options: LegalPlayerChoiceOptions | undefined,
  subject?: string,
): string | undefined {
  if (options === undefined || !isCommitChoiceType(options.choiceType)) {
    return undefined;
  }
  let phase = 'ranged attack';
  if (options.choiceType === 'commitToMelee') {
    phase = 'melee';
  } else if (options.choiceType === 'commitToMovement') {
    phase = 'movement';
  }
  const instruction = `Commit a highlighted hand card to ${phase}.`;
  const hint =
    subject === undefined ? instruction : `${subject}. ${instruction}`;
  return hint;
}

export { commitHint };
