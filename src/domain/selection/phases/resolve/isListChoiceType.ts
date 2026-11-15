import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';

/**
 * Resolve choices whose options are a button list, not a board gesture.
 * The kind is `LegalPlayerChoiceOptions['choiceType']` from the rules package.
 */
export function isListChoiceType(
  choiceType: LegalPlayerChoiceOptions['choiceType'],
): boolean {
  // The melee, rally, retreat and stay-or-retreat choices are picked from
  // buttons (§4.4.2, §10.3, §6.3.2); the others are picked on the board or from
  // the hand.
  const list =
    choiceType === 'chooseMeleeResolution' ||
    choiceType === 'chooseRally' ||
    choiceType === 'chooseRetreatOption' ||
    choiceType === 'chooseWhetherToRetreat';
  // The choice panel shows its buttons for these.
  return list;
}
