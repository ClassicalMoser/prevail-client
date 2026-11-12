import { tempUnits } from '@classicalmoser/prevail-rules/sampleValues';
import type { Army } from '@classicalmoser/prevail-rules/domain';

import { validateArmyShape } from './validateArmyDraft';

/** African Elephants may be fielded at most twice in any army. */
const elephants = tempUnits.find(
  (unitType) => unitType.name === 'African Elephants',
);

describe('validate army shape', () => {
  it('rejects a loaded army over a unit limit before any mode is chosen', () => {
    expect.hasAssertions();
    // A third elephant is one past the limit, whatever mode is played later.
    const army: Army = {
      commandCards: [],
      id: '33333333-3333-4333-8333-333333333333',
      name: 'Test Army',
      units: elephants ? [{ count: 3, unitType: elephants }] : [],
    };

    const result = validateArmyShape(army);

    expect(result).toStrictEqual({
      messages: ['Count must be less than or equal to unit type limit.'],
      success: false,
    });
  }, 1000);
});
