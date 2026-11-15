import { whiteMiniStarterArmy } from '@classicalmoser/prevail-rules/sampleValues';
import type { Army } from '@classicalmoser/prevail-rules/domain';
import { armyUnitCounts } from './armyUnitCounts';

describe('armyUnitCounts function', () => {
  it('lists each unit with its count, in roster order', () => {
    expect.hasAssertions();
    const [first, second] = whiteMiniStarterArmy.units;
    const army: Army = {
      ...whiteMiniStarterArmy,
      units: [
        {
          ...first,
          count: 4,
          unitType: { ...first.unitType, name: 'Velites' },
        },
        {
          ...second,
          count: 2,
          unitType: { ...second.unitType, name: 'Hastati' },
        },
      ],
    };

    expect(armyUnitCounts(army)).toBe('Velites ×4 · Hastati ×2');
  }, 1000);

  it('says nothing for an army with no units', () => {
    expect.hasAssertions();

    expect(armyUnitCounts({ ...whiteMiniStarterArmy, units: [] })).toBe('');
  }, 1000);
});
