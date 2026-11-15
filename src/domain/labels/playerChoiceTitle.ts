// TODO(misleading): 'Choose unit to fire' names a ranged attack "fire", a
// connotation the game lacks (STYLE, Names). The rules call it a ranged attack
// (§7.4). A different title settles it; the wording is the author's call.
// TODO(wrong): `doneIssuingCommands` is not a choice type in prevail-rules
// (`playerChoices` has no such entry), so that title can never be shown.
// What would settle it: key the table by `PlayerChoiceType` so a stale or
// missing key fails to compile.
/**
 * Player-facing title for the choice the seat is being asked to make.
 * An unknown type is spaced from camelCase so a new rules choice still reads as words.
 */
const CHOICE_TITLES: Record<string, string> = {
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
  issueCommand: 'Issue command',
  doneIssuingCommands: 'Done issuing',
  moveUnit: 'Move unit',
  moveCommander: 'Move commander',
  performRangedAttack: 'Ranged attack',
  chooseMeleeResolution: 'Choose melee',
  chooseRally: 'Rally',
  chooseRetreatOption: 'Retreat',
  chooseWhetherToRetreat: 'Retreat?',
};

// TODO(composition): the same camelCase-to-words helper is written in
// `gameState/phaseSummary` and `authoring/gameModeLabel`. Compared: all three
// split on capitals and uppercase the first letter, and none throws. It is a
// plausible fallback DESIGN forbids (see `playerChoiceTitle`), so the
// settlement is to delete the fallback, not to share it.
function titleCaseCamel(value: string): string {
  // A camelCase key is split before each capital, so words come apart.
  const spaced = value.replaceAll(/(?<capital>[A-Z])/gu, ' $<capital>');

  // The first letter is capitalised so the result reads as a title.
  const titled = spaced.replace(/^./u, (character) => character.toUpperCase());

  // The caller gets spaced words, not a key.
  return titled;
}

// TODO(wrong): takes a `string`, not the rules' `PlayerChoiceType`, and
// invents a title for a key it does not know: "a fallback that paints
// something plausible when the real value is missing" (DESIGN). What would
// settle it: take `PlayerChoiceType` and index a `Record<PlayerChoiceType,
// string>`, so a new rules choice fails to compile until it is titled.
/**
 * The title the choice panel shows for a rules choice type. Total: no choice
 * open answers `undefined`. Caller: `presentPlayChoice`, which shows 'Choice'
 * when it gets none.
 */
function playerChoiceTitle(choiceType?: string): string | undefined {
  // No choice is open for this seat, so there is nothing to title.
  if (choiceType === undefined) {
    return;
  }

  // A known choice gets the words the game uses for it.
  const known = CHOICE_TITLES[choiceType];
  if (known !== undefined) {
    // The caller gets the written title.
    return known;
  }

  // A key the table lacks is spaced into words rather than shown raw.
  const fallback = titleCaseCamel(choiceType);

  // The caller gets a guessed title.
  return fallback;
}

export { playerChoiceTitle };
