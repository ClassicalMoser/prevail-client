import type { PlayChoicePresentation } from '@ports';
import { choiceInstruction } from '../hints';
import { playerChoiceTitle } from '../labels/playerChoiceTitle';
import { idleChoice } from './fill/idleChoice';
import type { PresentPlayChoiceArgs } from './fill/presentPlayChoiceArgs';
import { presentCommitChoice } from './kinds/presentCommitChoice';
import { presentDoneIssuingChoice } from './kinds/presentDoneIssuingChoice';
import { presentIssueCommandChoice } from './kinds/presentIssueCommandChoice';
import { presentListChoice } from './kinds/presentListChoice';
import { presentMoveChoice } from './kinds/presentMoveChoice';
import { presentRangedChoice } from './kinds/presentRangedChoice';
import { presentRoutChoice } from './kinds/presentRoutChoice';
import { presentSetupChoice } from './kinds/presentSetupChoice';
import { presentSupportChoice } from './kinds/presentSupportChoice';

/**
 * Map seat legal options and staged selection into one play-rail view.
 * Each `choiceType` has its own presenter. This function only picks one.
 * Returns undefined when the seat has no legal options, or the choice type
 * is not one the client presents. The view keeps `options`. Idle UI traits
 * are `''`, `false`, or `[]`.
 */
function presentPlayChoice(
  args: PresentPlayChoiceArgs,
): PlayChoicePresentation | undefined {
  const options = args.legalOptions;
  if (options === undefined) {
    return undefined;
  }

  // Title and instruction follow the rules choice type, before any staged draft.
  const titled = playerChoiceTitle(options.choiceType);
  const title = titled === undefined ? 'Choice' : titled;
  const instruction = choiceInstruction(options);
  const pending = args.choicePending;
  const base = idleChoice({
    options,
    title,
    instruction,
    choicePending: pending,
  });

  switch (options.choiceType) {
    case 'setupUnits': {
      const setup = presentSetupChoice(base, args);
      return setup;
    }
    case 'commitToMelee':
    case 'commitToMovement':
    case 'commitToRangedAttack':
    case 'commitToRangedDefense': {
      const commit = presentCommitChoice(base, args);
      return commit;
    }
    case 'chooseRoutDiscard': {
      const rout = presentRoutChoice(base, args);
      return rout;
    }
    case 'assignUnitSupport': {
      const support = presentSupportChoice(base, args);
      return support;
    }
    case 'issueCommand': {
      const issueCommand = presentIssueCommandChoice(base, args);
      return issueCommand;
    }
    case 'doneIssuingCommands': {
      const doneIssuing = presentDoneIssuingChoice(base, args);
      return doneIssuing;
    }
    case 'moveUnit':
    case 'moveCommander': {
      const move = presentMoveChoice(base, args);
      return move;
    }
    case 'chooseMovingUnit': {
      // The board is the control: click one of the ordered units.
      const choose: PlayChoicePresentation = {
        ...base,
        detail: 'Click an ordered unit to move',
      };
      return choose;
    }
    case 'chooseShooter': {
      const choose: PlayChoicePresentation = {
        ...base,
        detail: 'Click an ordered unit to fire',
      };
      return choose;
    }
    case 'performRangedAttack': {
      const ranged = presentRangedChoice(base, args);
      return ranged;
    }
    case 'chooseCard': {
      // Answered from the hand. The rail keeps the idle view.
      return base;
    }
    case 'chooseMeleeResolution':
    case 'chooseRally':
    case 'chooseRetreatOption':
    case 'chooseWhetherToRetreat': {
      const list = presentListChoice(base, args);
      return list;
    }
    default: {
      return undefined;
    }
  }
}

export { presentPlayChoice };
