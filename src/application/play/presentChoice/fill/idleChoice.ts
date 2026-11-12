import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { PlayChoicePresentation } from '@ports';

/**
 * A choice with every UI trait at rest.
 * Presenters spread this and turn on only the traits their choice type uses.
 * `options` stays the rules object. The interface still reads `choiceType`.
 */
function idleChoice(args: {
  options: LegalPlayerChoiceOptions;
  title: string;
  instruction: string;
  choicePending: boolean;
}): PlayChoicePresentation {
  const choice: PlayChoicePresentation = {
    options: args.options,
    title: args.title,
    instruction: args.instruction,
    detail: '',
    choicePending: args.choicePending,
    canUndo: false,
    canRefuseCommit: false,
    canConfirm: false,
    canDoneIssuing: false,
    commanderRide: undefined,
    awaitingCommander: false,
    hasSetupUnits: false,
    commands: [],
    items: [],
    supportCategories: [],
  };
  return choice;
}

export { idleChoice };
