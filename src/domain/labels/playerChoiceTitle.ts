import type { PlayerChoiceType } from '@classicalmoser/prevail-rules/domain';

// TODO(misleading): 'Choose unit to fire' names a ranged attack "fire", a
// connotation the game lacks (STYLE, Names). The rules call it a ranged attack
// (§7.4). A different title settles it; the wording is the author's call.
/**
 * Player-facing title for the choice the seat is being asked to make. Keyed by
 * the rules' choice type, so a choice the rules add fails to compile here
 * until it is titled.
 */
const CHOICE_TITLES: Record<PlayerChoiceType, string> = {
  setupUnits: 'Place units',
  chooseCard: 'Choose a card',
  commitToMelee: 'Commit to melee',
  commitToMovement: 'Commit to movement',
  commitToRangedAttack: 'Commit to ranged',
  commitToRangedDefense: 'Defend against ranged',
  chooseMovingUnit: 'Choose unit to move',
  chooseShooter: 'Choose unit to fire',
  chooseRoutDiscard: 'Rout discard',
  assignUnitSupport: 'Assign support',
  issueCommands: 'Issue commands',
  moveUnit: 'Move unit',
  moveCommander: 'Move commander',
  performRangedAttack: 'Ranged attack',
  chooseMeleeResolution: 'Choose melee',
  chooseRally: 'Rally',
  chooseRetreatOption: 'Retreat',
  chooseWhetherToRetreat: 'Retreat?',
};

/**
 * The title the choice panel shows for a rules choice type. Caller:
 * `presentPlayChoice`.
 */
function playerChoiceTitle(choiceType: PlayerChoiceType): string {
  // Every choice the rules can ask has its words in the table.
  return CHOICE_TITLES[choiceType];
}

export { playerChoiceTitle };
