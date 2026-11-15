import type { PlayChoicePresentation } from '@ports';
import { choiceInstruction } from '@hints';
import { playerChoiceTitle } from '@labels';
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

  // No choice is owed to this seat, so the rail shows none.
  if (options === undefined) {
    return undefined;
  }

  // Title and instruction follow the rules choice type, before any staged draft.
  const titled = playerChoiceTitle(options.choiceType);
  const title = titled === undefined ? 'Choice' : titled;
  const instruction = choiceInstruction(options);
  const pending = args.choicePending;

  // Every rail starts at rest; each presenter turns on only what its choice
  // needs.
  const base = idleChoice({
    options,
    title,
    instruction,
    choicePending: pending,
  });

  // The choice type says which presenter owns the rail.
  switch (options.choiceType) {
    case 'setupUnits': {
      // Deployment (§3.5): undo a placement, and a prompt when the commander is
      // next.
      const setup = presentSetupChoice(base, args);
      return setup;
    }
    case 'commitToMelee':
    case 'commitToMovement':
    case 'commitToRangedAttack':
    case 'commitToRangedDefense': {
      // A commitment (§8): the hand is the control; the rail offers the
      // decline.
      const commit = presentCommitChoice(base, args);
      return commit;
    }
    case 'chooseRoutDiscard': {
      // Paying Morale for a rout (§9.3.2): cards are picked in the hand.
      const rout = presentRoutChoice(base, args);
      return rout;
    }
    case 'assignUnitSupport': {
      // The unit support check (§10.4): one button per category of places.
      const support = presentSupportChoice(base, args);
      return support;
    }
    case 'issueCommand': {
      // Issuing the card's command (§4.3.1): the offered orders and their
      // Confirm.
      const issueCommand = presentIssueCommandChoice(base, args);
      return issueCommand;
    }
    case 'doneIssuingCommands': {
      // No order can be given to anyone, so the player may only stop (§4.3.3).
      const doneIssuing = presentDoneIssuingChoice(base, args);
      return doneIssuing;
    }
    case 'moveUnit':
    case 'moveCommander': {
      // A move (§4.2, §4.3.10) is made on the board; the rail shows progress.
      const move = presentMoveChoice(base, args);
      return move;
    }
    case 'chooseMovingUnit': {
      // The board is the control: click one of the ordered units.
      const choose: PlayChoicePresentation = {
        ...base,
        detail: 'Click an ordered unit to move',
      };
      // The rail tells the player to pick the next unit to move (§4.3.10 step
      // 1).
      return choose;
    }
    case 'chooseShooter': {
      // The board is the control here too: click one of the ordered shooters.
      const choose: PlayChoicePresentation = {
        ...base,
        detail: 'Click an ordered unit to fire',
      };
      // The rail tells the player to pick the next shooter (§4.3.11 step 1).
      return choose;
    }
    case 'performRangedAttack': {
      // Aiming the shot (§4.3.11): target and supporters are picked on the
      // board.
      const ranged = presentRangedChoice(base, args);
      return ranged;
    }
    case 'chooseCard': {
      // Answered from the hand. The rail keeps the idle view.
      // The rail shows its title and instruction and nothing else (§4.1.1).
      return base;
    }
    case 'chooseMeleeResolution':
    case 'chooseRally':
    case 'chooseRetreatOption':
    case 'chooseWhetherToRetreat': {
      // Answered from buttons: the next fight (§4.4.2), rally (§10.3), or
      // retreat (§6.3.2, §9.1.3).
      const list = presentListChoice(base, args);
      return list;
    }
    default: {
      // The client has no rail for this choice type; nothing is shown.
      return undefined;
    }
  }
}

export { presentPlayChoice };
