import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { PlayChoicePresentation } from '@ports';

/**
 * A choice with every UI trait at rest.
 * Presenters spread this and turn on only the traits their choice type uses.
 * `options` stays the rules object. The interface still reads `choiceType`.
 */
function idleChoice(args: {
  /** The rules' legal options for the choice owed. */
  options: LegalPlayerChoiceOptions;
  /** The heading for this choice type. */
  title: string;
  /** What the player is asked to do. */
  instruction: string;
  /** A choice is in flight; copied onto the view. */
  choicePending: boolean;
}): PlayChoicePresentation {
  // Everything but the title, instruction and pending flag is at rest: no hint,
  // no enabled button, no list. A presenter turns on what its choice uses.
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
  // The rail view with nothing turned on, for a presenter to spread and fill.
  return choice;
}

export { idleChoice };
