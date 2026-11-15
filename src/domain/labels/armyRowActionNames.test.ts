import { whiteMiniStarterArmy } from '@classicalmoser/prevail-rules/sampleValues';
import type { Army } from '@classicalmoser/prevail-rules/domain';
import { armyRowActionNames } from './armyRowActionNames';

describe('armyRowActionNames function', () => {
  it('names Edit and Archive after the army', () => {
    expect.hasAssertions();
    const army: Army = { ...whiteMiniStarterArmy, name: 'Iron Legion' };
    const names = armyRowActionNames(army);

    expect(names).toStrictEqual({
      edit: 'Edit Iron Legion',
      archive: 'Archive Iron Legion',
    });
  }, 1000);

  it('names an army with a blank name as untitled', () => {
    expect.hasAssertions();
    const army: Army = { ...whiteMiniStarterArmy, name: '  ' };
    const names = armyRowActionNames(army);

    expect(names.edit).toBe('Edit Untitled army');
  }, 1000);
});
