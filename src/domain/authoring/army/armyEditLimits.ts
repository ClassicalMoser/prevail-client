import {
  armyCompositionByMode,
  armyCompositionInitiatives,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Army,
  ArmyCompositionRules,
  CommandCard,
  GameModeName,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';

/**
 * Total command cards a mode allows, or undefined when the mode has no cap.
 * `cardsPerInitiative` uses null for "uncapped". That null stays on the rules
 * object; this function answers the client with undefined.
 */
// TODO(composition): this file restates the rules' composition checks
// (`refineArmyComposition` in prevail-rules) as questions the editor asks
// before an edit: the per-initiative cap, the unit-type cap, the card total.
// The rules' schema stays the judge (`validateArmyForMode`), but the two can
// drift. Compared: `refineArmyComposition` is not exported; it checks "exactly"
// per initiative, while `canAddCommandCard` checks "fewer than" as the author
// builds up. What would settle it: export a `canAdd*` pair from the rules.
// Callers of this one: `armyCompositionNotes` and `canAddCommandCard` here.
const maxCommandCardsForMode = (mode: GameModeName): number | undefined => {
  const cardsPerInitiative = armyCompositionByMode[mode].cardsPerInitiative;
  // Null on the composition rule means the mode does not limit the deck.
  if (cardsPerInitiative === null) {
    return undefined;
  }

  // Equal cards at each initiative value (§3.1.7) make the total.
  return cardsPerInitiative * armyCompositionInitiatives.length;
};

// How many copies of a unit type one army may field: its printed limit (§3.1.4).
// The rules cap that at 12; the schema enforces it, not this.
const maxCopiesForUnit = (unitType: UnitType): number => unitType.limit;

// Whether the mode has a free slot for one more different unit type (§3.1.3).
// Called by `armyCanAddUnit` and `armyWithUnitCount`.
const canAddUnitType = (army: Army, mode: GameModeName): boolean =>
  army.units.length < armyCompositionByMode[mode].maxUnitTypeCount;

// Whether the mode still has room for this card. Called by `commandCardAction`
// and `armyWithCommandCard`.
const canAddCommandCard = (
  army: Army,
  mode: GameModeName,
  card: CommandCard,
): boolean => {
  // No command card may appear twice in one army (§3.1.5).
  if (army.commandCards.some((c) => c.id === card.id)) {
    return false;
  }

  // A mode with no per-initiative rule (the tutorial) takes any card.
  const rules = armyCompositionByMode[mode];
  if (rules.cardsPerInitiative === null) {
    return true;
  }

  // The hand has a fixed size in the mode (§3.1.3).
  const maxTotal = maxCommandCardsForMode(mode);
  if (maxTotal !== undefined && army.commandCards.length >= maxTotal) {
    return false;
  }

  // Each initiative value gets the same number of cards (§3.1.7), so a card
  // is refused when its value is already full.
  const forInitiative = army.commandCards.filter(
    (c) => c.initiative === card.initiative,
  ).length;

  // The caller gets whether this card's initiative value has room.
  return forInitiative < rules.cardsPerInitiative;
};

// The rules package's composition limits for a mode, passed through so callers
// read them from here. Used by `projectArmyBudget`; no caller outside this
// folder.
const compositionRules = (mode: GameModeName): ArmyCompositionRules =>
  armyCompositionByMode[mode];

export {
  maxCommandCardsForMode,
  maxCopiesForUnit,
  canAddUnitType,
  canAddCommandCard,
  compositionRules,
};
