import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';

/**
 * Resolve choices whose options are a button list, not a board gesture.
 * The kind is `LegalPlayerChoiceOptions['choiceType']` from the rules package.
 */
export function isListChoiceType(
  choiceType: LegalPlayerChoiceOptions['choiceType'],
): boolean {
  const list =
    choiceType === 'chooseMeleeResolution' ||
    choiceType === 'chooseRally' ||
    choiceType === 'chooseRetreatOption' ||
    choiceType === 'chooseWhetherToRetreat';
  return list;
}
