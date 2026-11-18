import { tempUnits } from '@classicalmoser/prevail-rules/sampleValues';
import { createUnitInstance } from '@classicalmoser/prevail-rules/domain';

import { reserveBySide } from './reserveBySide';

describe('reserveBySide function', () => {
  it('splits the reserve by side, one group per type', () => {
    expect.hasAssertions();
    const reserve = reserveBySide([
      createUnitInstance('white', tempUnits[0], 1),
      createUnitInstance('black', tempUnits[0], 1),
      createUnitInstance('white', tempUnits[0], 2),
      createUnitInstance('black', tempUnits[1], 1),
    ]);

    expect(reserve.white.map((group) => group.remaining)).toStrictEqual([2]);
    expect(reserve.black.map((group) => group.unitType.id)).toStrictEqual([
      tempUnits[0].id,
      tempUnits[1].id,
    ]);
  }, 1000);

  it('gives two empty rosters before a state arrives', () => {
    expect.hasAssertions();

    expect(reserveBySide(undefined)).toStrictEqual({ white: [], black: [] });
  }, 1000);
});
