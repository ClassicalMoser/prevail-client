import type {
  Command,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type {
  PlayChoiceListItem,
  PlayChoicePresentation,
  PlayCommandOption,
} from '@ports';
import type { CombatContextView } from './combatContextFromState';
import {
  assignUnitSupportHint,
  boardProgressHint,
  choiceInstruction,
  commitHint,
  routDiscardHint,
} from './hints';
import { playerChoiceTitle } from './playerChoiceTitle';
import type { ChoiceListItem, SeatSelection } from './selection';

interface PresentPlayChoiceArgs {
  legalOptions: LegalPlayerChoiceOptions | undefined;
  selection: SeatSelection;
  choicePending: boolean;
  canUndo: boolean;
  canRefuseCommit: boolean;
  canConfirmIssue: boolean;
  canDoneIssuing: boolean;
  canConfirmPerformRanged: boolean;
  canConfirmAssignUnitSupport: boolean;
  choiceItems: readonly ChoiceListItem[];
  issueCommands: readonly {
    index: number;
    label: string;
    command: Command;
  }[];
  combatContext: CombatContextView | undefined;
  /** True when setup roster still has units to place. */
  hasSetupUnits: boolean;
}

function textOrEmpty(value: string | undefined): string {
  if (value === undefined) {
    return '';
  }
  return value;
}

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
    awaitingCommander: false,
    hasSetupUnits: false,
    commands: [],
    items: [],
  };
  return choice;
}

function commandOptions(args: PresentPlayChoiceArgs): PlayCommandOption[] {
  const selectedCommand =
    args.selection.kind === 'issueCommand' ? args.selection.command : undefined;
  const commands = args.issueCommands.map((entry) => {
    const selected =
      selectedCommand !== undefined && entry.command === selectedCommand;
    const option: PlayCommandOption = {
      command: entry.command,
      index: entry.index,
      label: entry.label,
      selected,
    };
    return option;
  });
  return commands;
}

function listItems(items: readonly ChoiceListItem[]): PlayChoiceListItem[] {
  const listed = items.map((item) => {
    const listItem: PlayChoiceListItem = {
      event: item.event,
      id: item.id,
      label: item.label,
    };
    return listItem;
  });
  return listed;
}

/**
 * Map seat legal options and staged selection into a play-rail view.
 * The view keeps `options`. UI traits are filled in; idle values are `''`, `false`, or `[]`.
 * Returns undefined when the seat has no legal options, or the choice type is unknown.
 */
function presentPlayChoice(
  args: PresentPlayChoiceArgs,
): PlayChoicePresentation | undefined {
  const options = args.legalOptions;
  if (options === undefined) {
    return undefined;
  }

  const titled = playerChoiceTitle(options.choiceType);
  const title = titled === undefined ? 'Choice' : titled;
  const instruction = choiceInstruction(options);
  const progress = textOrEmpty(boardProgressHint(args.selection));
  const pending = args.choicePending;
  const base = idleChoice({
    options,
    title,
    instruction,
    choicePending: pending,
  });

  switch (options.choiceType) {
    case 'setupUnits': {
      const awaitingCommander =
        args.selection.kind === 'setup' && args.selection.awaitingCommander;
      const setup: PlayChoicePresentation = {
        ...base,
        awaitingCommander,
        hasSetupUnits: args.hasSetupUnits,
        canUndo: args.canUndo,
      };
      return setup;
    }
    case 'commitToMelee':
    case 'commitToMovement':
    case 'commitToRangedAttack': {
      const commit: PlayChoicePresentation = {
        ...base,
        detail: textOrEmpty(commitHint(options, args.combatContext)),
        canRefuseCommit: args.canRefuseCommit,
      };
      return commit;
    }
    case 'chooseRoutDiscard': {
      const rout: PlayChoicePresentation = {
        ...base,
        detail: textOrEmpty(routDiscardHint(options, args.selection)),
      };
      return rout;
    }
    case 'assignUnitSupport': {
      const support: PlayChoicePresentation = {
        ...base,
        detail: textOrEmpty(assignUnitSupportHint(options, args.selection)),
        canConfirm: args.canConfirmAssignUnitSupport,
        canUndo: args.canUndo,
      };
      return support;
    }
    case 'issueCommand': {
      const commands = commandOptions(args);
      const issueCommand: PlayChoicePresentation = {
        ...base,
        detail: progress,
        commands,
        canConfirm: args.canConfirmIssue,
        canDoneIssuing: args.canDoneIssuing,
        canUndo: args.canUndo,
      };
      return issueCommand;
    }
    case 'doneIssuingCommands': {
      const doneIssuing: PlayChoicePresentation = {
        ...base,
        canDoneIssuing: args.canDoneIssuing,
      };
      return doneIssuing;
    }
    case 'moveUnit':
    case 'moveCommander': {
      const move: PlayChoicePresentation = {
        ...base,
        detail: progress,
        canUndo: args.canUndo,
      };
      return move;
    }
    case 'performRangedAttack': {
      const ranged: PlayChoicePresentation = {
        ...base,
        detail: progress,
        canConfirm: args.canConfirmPerformRanged,
        canUndo: args.canUndo,
      };
      return ranged;
    }
    case 'chooseCard': {
      return base;
    }
    case 'chooseMeleeResolution':
    case 'chooseRally':
    case 'chooseRetreatOption':
    case 'chooseWhetherToRetreat': {
      const list: PlayChoicePresentation = {
        ...base,
        items: listItems(args.choiceItems),
      };
      return list;
    }
    default: {
      return undefined;
    }
  }
}

export { presentPlayChoice };
export type { PresentPlayChoiceArgs };
