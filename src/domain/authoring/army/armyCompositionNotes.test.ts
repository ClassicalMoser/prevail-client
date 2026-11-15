import { armyCompositionByMode } from '@classicalmoser/prevail-rules/domain';
import type { ArmyBudgetProjection } from './projectArmyBudget';
import { armyCompositionNotes } from './armyCompositionNotes';

// A projection written by hand rather than from `projectArmyBudget`, so the
// cases test how notes are made from figures. Cost is over the ceiling and the
// morale floor is unset, so a met, an unmet and an absent rule are all present.
const budget: ArmyBudgetProjection = {
  rules: {
    ...armyCompositionByMode.mini,
    maxArmyCost: 50,
    minMoraleValue: null,
    cardsPerInitiative: 1,
  },
  totalCost: 60,
  totalMorale: 4,
  cardsByInitiative: { 1: 1, 2: 0 },
  unitTypeSlotsUsed: 2,
  unitTypeSlotsMax: 4,
  commandCardCount: 1,
  commandCardMax: undefined,
  satisfied: {
    cost: false,
    morale: true,
    unitTypes: true,
    commandTotal: true,
    byInitiative: { 1: true, 2: false },
  },
};

describe('armyCompositionNotes function', () => {
  it('shows figures to the eye and says the state in words', () => {
    expect.hasAssertions();
    const [cost] = armyCompositionNotes(budget);

    expect(cost).toStrictEqual({
      key: 'cost',
      text: 'Cost 60/50',
      label: 'Cost 60 of at most 50, not met',
      met: false,
    });
  }, 1000);

  it('leaves out the rules the mode does not set', () => {
    expect.hasAssertions();
    const keys = armyCompositionNotes(budget).map((entry) => entry.key);

    expect(keys).toStrictEqual([
      'cost',
      'unitTypes',
      'initiative-1',
      'initiative-2',
    ]);
  }, 1000);

  it('spells out initiative for assistive technology', () => {
    expect.hasAssertions();
    const second = armyCompositionNotes(budget).at(-1);

    expect(second).toStrictEqual({
      key: 'initiative-2',
      text: 'Init 2: 0/1',
      label: 'Initiative 2: 0 of 1 cards, not met',
      met: false,
    });
  }, 1000);
});
