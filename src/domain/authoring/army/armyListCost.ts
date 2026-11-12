import type { Army } from '@classicalmoser/prevail-rules/domain';

/**
 * Combined list cost checked against `ArmyCompositionRules.maxArmyCost`.
 * Each unit copy contributes the unit type's cost. Each command card
 * contributes its own cost once.
 */
const armyListCost = (army: Army): number => {
  const unitCost = army.units.reduce(
    (sum, unit) => sum + unit.count * unit.unitType.cost,
    0,
  );
  const cardCost = army.commandCards.reduce((sum, card) => sum + card.cost, 0);
  const total = unitCost + cardCost;
  return total;
};

export { armyListCost };
