import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';

/**
 * Static how-to copy for a choice.
 * The board, hand, and decision buttons already say what to do, so this stays empty.
 */
function choiceInstruction(
  options: LegalPlayerChoiceOptions | undefined,
): string {
  if (options === undefined) {
    return '';
  }
  return '';
}

export { choiceInstruction };
