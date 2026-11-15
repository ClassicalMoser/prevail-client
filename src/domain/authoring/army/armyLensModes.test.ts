import { armyLensModes, isArmyLensMode } from './armyLensModes';

describe('armyLensModes list', () => {
  it('lists mini, standard, and epic', () => {
    expect.hasAssertions();

    expect(armyLensModes).toStrictEqual(['mini', 'standard', 'epic']);
    expect(isArmyLensMode('standard')).toBe(true);
    expect(isArmyLensMode('tutorial')).toBe(false);
  }, 1000);
});
