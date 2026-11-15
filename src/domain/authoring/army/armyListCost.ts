import type { Army } from '@classicalmoser/prevail-rules/domain';

/**
 * Combined list cost checked against `ArmyCompositionRules.maxArmyCost`.
 * Each unit copy contributes the unit type's cost. Each command card
 * contributes its own cost once.
 */
// TODO(composition): the same sum is written inline in prevail-rules'
// `refineArmyComposition` (unit cost times count, plus each card's cost),
// which is not exported. Compared: identical, and both leave out scenario
// cards, which §3.1.3 counts toward total cost and §3.1.8 says an army carries;
// whether the `Army` type has them is what would settle the omission. An
// exported cost from the rules package would settle the duplicate.
// Caller: `projectArmyBudget`.
const armyListCost = (army: Army): number => {
  // Every copy of a unit costs its type's cost (§3.1.3).
  const unitCost = army.units.reduce(
    (sum, unit) => sum + unit.count * unit.unitType.cost,
    0,
  );

  // Each command card costs its own cost once, since there is one copy (§3.1.5).
  const cardCost = army.commandCards.reduce((sum, card) => sum + card.cost, 0);
  const total = unitCost + cardCost;

  // The caller gets the figure the mode's cost ceiling is compared with.
  return total;
};

export { armyListCost };
