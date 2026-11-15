import {
  armyCompositionByMode,
  armyCompositionInitiatives,
  gameModeNames,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Army,
  ArmyCompositionRules,
  GameModeName,
} from '@classicalmoser/prevail-rules/domain';
import { maxCommandCardsForMode } from './armyEditLimits';
import { armyListCost } from './armyListCost';

/**
 * True when `value` is one of the rules package's game mode names.
 * A control value arrives as a string. This is the only narrowing.
 */
// TODO(composition): the same loop over `gameModeNames` is in `gameModeLabel`
// and `isArmyLensMode`; the rules package also exports `gameModeNameSchema`,
// which `safeParse` answers the same question with (as `recoverUnitCardDraft`
// does for traits). Compared: all answer yes or no and none throws. One
// narrowing would settle it. Caller: `useArmyEditor`.
function isGameModeName(value: string): value is GameModeName {
  for (const name of gameModeNames) {
    if (name === value) {
      return true;
    }
  }

  // Not a mode the rules know.
  return false;
}

/**
 * Composition feedback for one army under one mode.
 * The mode is a lens. It is not stored on the army.
 */
// Written by `projectArmyBudget`; read by `armyCompositionNotes` and
// `armyBudgetIsMet`, and shown in the composition panel.
interface ArmyBudgetProjection {
  /** The mode's limits, as the rules package sets them. */
  rules: ArmyCompositionRules;
  /** Units and cards together, against the cost ceiling (§3.1.3). */
  totalCost: number;
  /** The units' Morale summed, against the floor (§3.1.6). */
  totalMorale: number;
  /** Command cards at each initiative value (§3.1.7), zero where none. */
  cardsByInitiative: Readonly<Record<number, number>>;
  /** Different unit types in the army now. */
  unitTypeSlotsUsed: number;
  /** Different unit types the mode allows. */
  unitTypeSlotsMax: number;
  /** Command cards in the army now. */
  commandCardCount: number;
  /** The hand size the mode fixes, or `undefined` where it fixes none. */
  commandCardMax: number | undefined;
  /** Which composition requirements are currently met (for status-bar highlighting). */
  satisfied: {
    /** Cost is within the ceiling, or the mode sets none. */
    cost: boolean;
    /** Morale reaches the floor, or the mode sets none. */
    morale: boolean;
    /** The army has no more unit types than the mode allows. */
    unitTypes: boolean;
    /** The hand is the size the mode fixes, or the mode fixes none. */
    commandTotal: boolean;
    /** Each initiative value holds exactly the mode's number of cards. */
    byInitiative: Readonly<Record<number, boolean>>;
  };
}

/**
 * Cost, morale, and command counts against the mode's composition rules.
 * `satisfied` is the same comparison the status bar highlights. A null rule
 * means that requirement is not in force, so it counts as met.
 */
// TODO(composition): this restates the comparisons in prevail-rules'
// `refineArmyComposition` (cost ceiling, morale floor, unit-type cap, exact
// cards per initiative) so the panel can show progress; the rules' schema
// remains the judge in `validateArmyForMode`. The two can drift. Compared:
// the same four tests, but this one returns figures and booleans where the
// rules package adds issues. An exported pure check from the rules package,
// returning figures, would settle it. Total. Caller: `useArmyEditor`.
function projectArmyBudget(
  army: Army,
  mode: GameModeName,
): ArmyBudgetProjection {
  const rules = armyCompositionByMode[mode];

  // Cost counts units and cards together (§3.1.3).
  const totalCost = armyListCost(army);

  // Morale counts every copy of every unit (§3.1.3).
  const totalMorale = army.units.reduce((sum, unit) => {
    const morale = sum + unit.count * unit.unitType.morale;
    return morale;
  }, 0);
  // Every initiative value starts at zero so the panel shows a row for a value
  // with no cards yet (§3.1.7).
  const cardsByInitiative: Record<number, number> = {};
  for (const initiative of armyCompositionInitiatives) {
    cardsByInitiative[initiative] = 0;
  }
  for (const card of army.commandCards) {
    const previous = cardsByInitiative[card.initiative] ?? 0;
    cardsByInitiative[card.initiative] = previous + 1;
  }
  const commandCardMax = maxCommandCardsForMode(mode);

  // Each initiative value must hold exactly the mode's number of cards; a mode
  // with no per-initiative rule is met by any count.
  const byInitiativeSatisfied: Record<number, boolean> = {};
  for (const initiative of armyCompositionInitiatives) {
    const count = cardsByInitiative[initiative] ?? 0;
    const met =
      rules.cardsPerInitiative === null || count === rules.cardsPerInitiative;
    byInitiativeSatisfied[initiative] = met;
  }

  // A rule the mode does not set (null) counts as met, so the tutorial shows
  // no unmet row.
  const satisfied = {
    cost: rules.maxArmyCost === null || totalCost <= rules.maxArmyCost,
    morale:
      rules.minMoraleValue === null || totalMorale >= rules.minMoraleValue,
    unitTypes: army.units.length <= rules.maxUnitTypeCount,
    commandTotal:
      commandCardMax === undefined ||
      army.commandCards.length === commandCardMax,
    byInitiative: byInitiativeSatisfied,
  };
  const projection: ArmyBudgetProjection = {
    rules,
    totalCost,
    totalMorale,
    cardsByInitiative,
    unitTypeSlotsUsed: army.units.length,
    unitTypeSlotsMax: rules.maxUnitTypeCount,
    commandCardCount: army.commandCards.length,
    commandCardMax,
    satisfied,
  };

  // The caller gets the figures and which requirements they meet.
  return projection;
}

/**
 * True when every composition requirement in the projection is met
 * and the draft itself has no shape errors.
 */
// Called by `useArmyEditor` to decide whether the army may be saved.
function armyBudgetIsMet(
  budget: ArmyBudgetProjection | undefined,
  hasDraft: boolean,
  hasShapeErrors: boolean,
): boolean {
  // Nothing is met before there is a draft and a mode to measure it against,
  // or while the draft is malformed.
  if (budget === undefined || !hasDraft || hasShapeErrors) {
    return false;
  }
  const { satisfied } = budget;

  // Every initiative value must be met, not only the total.
  const initiativesMet = Object.values(satisfied.byInitiative).every(Boolean);
  const met =
    satisfied.cost &&
    satisfied.morale &&
    satisfied.unitTypes &&
    satisfied.commandTotal &&
    initiativesMet;

  // The caller gets whether the army meets every requirement of the mode.
  return met;
}

export { armyBudgetIsMet, isGameModeName, projectArmyBudget };
export type { ArmyBudgetProjection };
