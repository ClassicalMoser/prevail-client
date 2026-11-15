import {
  tempCommandCards,
  tempUnits,
  whiteMiniStarterArmy,
} from '@classicalmoser/prevail-rules/sampleValues';
import type { Army } from '@classicalmoser/prevail-rules/domain';
import { armyListCost } from './armyListCost';

describe('armyListCost function', () => {
  it('adds each unit copy cost to each command card cost', () => {
    expect.hasAssertions();
    const unit = { ...tempUnits[0], cost: 7 };
    const card = { ...tempCommandCards[0], cost: 3 };
    const army: Army = {
      ...whiteMiniStarterArmy,
      units: [{ unitType: unit, count: 2 }],
      commandCards: [card],
    };
    const cost = armyListCost(army);

    expect(cost).toBe(17);
  }, 1000);
});
