import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';

/**
 * Static how-to copy for a choice.
 * The board, hand, and decision buttons already say what to do, so this stays empty.
 */
// TODO(wrong): this answers '' whatever `options` holds, so it is a function that decides nothing; its only caller, `presentPlayChoice`, passes the result into `idleChoice` as the choice's instruction, which every presenter then leaves empty. Settle by removing it (and the `instruction` field it feeds) or by giving at least one choice the how-to line the header promises.
function choiceInstruction(
  options: LegalPlayerChoiceOptions | undefined,
): string {
  // TODO(composition): both branches answer the same; this check does nothing. It is here so the signature takes the options a future instruction would read. Settle with the removal above.
  if (options === undefined) {
    return '';
  }

  // The caller gets no line: the rail's controls already say what to do.
  return '';
}

export { choiceInstruction };
