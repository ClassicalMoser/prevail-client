import {
  tempCommandCards,
  tempUnits,
  whiteMiniStarterArmy,
} from '@classicalmoser/prevail-rules/sampleValues';
import type { Army } from '@classicalmoser/prevail-rules/domain';

import {
  canAddCommandCard,
  canAddUnitType,
  maxCommandCardsForMode,
  maxCopiesForUnit,
} from './armyEditLimits';

describe('armyEditLimits functions', () => {
  it('reports the max copies from the unit type limit', () => {
    expect.hasAssertions();
    const unit = tempUnits[0];
    const max = maxCopiesForUnit(unit);

    expect(max).toBe(unit.limit);
  }, 1000);

  it('allows another unit type while under the mode cap', () => {
    expect.hasAssertions();
    const army: Army = {
      ...whiteMiniStarterArmy,
      units: [],
    };
    const allowed = canAddUnitType(army, 'mini');

    expect(allowed).toBe(true);
  }, 1000);

  it('rejects a command card already in the army', () => {
    expect.hasAssertions();
    const card = tempCommandCards[0];
    const army: Army = {
      ...whiteMiniStarterArmy,
      commandCards: [card],
    };
    const allowed = canAddCommandCard(army, 'mini', card);

    expect(allowed).toBe(false);
  }, 1000);

  it('returns a total command-card cap for mini', () => {
    expect.hasAssertions();
    const max = maxCommandCardsForMode('mini');

    expect(max).toBeTypeOf('number');
  }, 1000);
});
