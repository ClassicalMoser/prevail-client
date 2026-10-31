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
function isGameModeName(value: string): value is GameModeName {
  for (const name of gameModeNames) {
    if (name === value) {
      return true;
    }
  }
  return false;
}

/**
 * Composition feedback for one army under one mode.
 * The mode is a lens. It is not stored on the army.
 */
interface ArmyBudgetProjection {
  rules: ArmyCompositionRules;
  totalCost: number;
  totalMorale: number;
  cardsByInitiative: Readonly<Record<number, number>>;
  unitTypeSlotsUsed: number;
  unitTypeSlotsMax: number;
  commandCardCount: number;
  commandCardMax: number | undefined;
  /** Which composition requirements are currently met (for status-bar highlighting). */
  satisfied: {
    cost: boolean;
    morale: boolean;
    unitTypes: boolean;
    commandTotal: boolean;
    byInitiative: Readonly<Record<number, boolean>>;
  };
}

/**
 * Cost, morale, and command counts against the mode's composition rules.
 * `satisfied` is the same comparison the status bar highlights. A null rule
 * means that requirement is not in force, so it counts as met.
 */
function projectArmyBudget(
  army: Army,
  mode: GameModeName,
): ArmyBudgetProjection {
  const rules = armyCompositionByMode[mode];
  const totalCost = armyListCost(army);
  const totalMorale = army.units.reduce((sum, unit) => {
    const morale = sum + unit.count * unit.unitType.morale;
    return morale;
  }, 0);
  const cardsByInitiative: Record<number, number> = {};
  for (const initiative of armyCompositionInitiatives) {
    cardsByInitiative[initiative] = 0;
  }
  for (const card of army.commandCards) {
    const previous = cardsByInitiative[card.initiative] ?? 0;
    cardsByInitiative[card.initiative] = previous + 1;
  }
  const commandCardMax = maxCommandCardsForMode(mode);

  const byInitiativeSatisfied: Record<number, boolean> = {};
  for (const initiative of armyCompositionInitiatives) {
    const count = cardsByInitiative[initiative] ?? 0;
    const met =
      rules.cardsPerInitiative === null || count === rules.cardsPerInitiative;
    byInitiativeSatisfied[initiative] = met;
  }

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
  return projection;
}

/**
 * True when every composition requirement in the projection is met
 * and the draft itself has no shape errors.
 */
function armyBudgetIsMet(
  budget: ArmyBudgetProjection | undefined,
  hasDraft: boolean,
  hasShapeErrors: boolean,
): boolean {
  if (budget === undefined || !hasDraft || hasShapeErrors) {
    return false;
  }
  const { satisfied } = budget;
  const initiativesMet = Object.values(satisfied.byInitiative).every(Boolean);
  const met =
    satisfied.cost &&
    satisfied.morale &&
    satisfied.unitTypes &&
    satisfied.commandTotal &&
    initiativesMet;
  return met;
}

export { armyBudgetIsMet, isGameModeName, projectArmyBudget };
export type { ArmyBudgetProjection };
