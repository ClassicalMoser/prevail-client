import {
  tempUnits,
  whiteStandardStarterArmy,
} from '@classicalmoser/prevail-rules/sampleValues';
import type { Army } from '@classicalmoser/prevail-rules/domain';

import {
  armiesForMode,
  armiesInNoMode,
  validateArmyShape,
} from './validateArmyDraft';

/** North African Elephants may be fielded at most four times in any army. */
const elephants = tempUnits.find(
  (unitType) => unitType.name === 'North African Elephants',
);

describe('validateArmyShape function', () => {
  it('rejects a loaded army over a unit limit before any mode is chosen', () => {
    expect.hasAssertions();
    // A fifth elephant is one past the limit, whatever mode is played later.
    const army: Army = {
      commandCards: [],
      id: '33333333-3333-4333-8333-333333333333',
      name: 'Test Army',
      units: elephants ? [{ count: 5, unitType: elephants }] : [],
    };

    const result = validateArmyShape(army);

    expect(result).toStrictEqual({
      messages: ['Count must be less than or equal to unit type limit.'],
      success: false,
    });
  }, 1000);
});

describe('armiesForMode and armiesInNoMode functions', () => {
  it('keeps the armies that meet the mode and drops the rest', () => {
    expect.hasAssertions();
    // An army with no units fails every mode's cost and morale rules (§3.1.3, §3.1.6), so it is the one dropped.
    const empty: Army = {
      commandCards: [],
      id: '44444444-4444-4444-8444-444444444444',
      name: 'Empty',
      units: [],
    };

    expect(
      armiesForMode([whiteStandardStarterArmy, empty], 'standard'),
    ).toStrictEqual([whiteStandardStarterArmy]);
  }, 1000);

  it('finds the armies that meet no mode at all', () => {
    expect.hasAssertions();
    // An empty army fails the mini and standard rules alike, so it is in no mode.
    const empty: Army = {
      commandCards: [],
      id: '55555555-5555-4555-8555-555555555555',
      name: 'Empty',
      units: [],
    };

    expect(
      armiesInNoMode([whiteStandardStarterArmy, empty], ['mini', 'standard']),
    ).toStrictEqual([empty]);
  }, 1000);
});
