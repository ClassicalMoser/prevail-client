import { createSeededRandom } from '@classicalmoser/prevail-rules/bot';
import type { Army } from '@classicalmoser/prevail-rules/domain';
import {
  tempCommandCards,
  tempUnits,
} from '@classicalmoser/prevail-rules/sampleValues';

import { armyLensModes } from './armyLensModes';
import { generatedArmy } from './generateArmy';
import { validateArmyForMode } from './validateArmyDraft';

/** An empty draft, as the server makes a new army. */
const emptyArmy: Army = {
  commandCards: [],
  id: '3f2b8c1e-5d4a-4e6b-9a7c-1d2e3f4a5b6c',
  name: 'My army',
  units: [],
};

/** An army that was not built counts as the empty draft, which no mode accepts. */
function orEmpty(army: Army | undefined): Army {
  return army ?? emptyArmy;
}

describe('generatedArmy function', () => {
  it.each(armyLensModes)(
    'builds a legal %s army',
    (mode) => {
      expect.hasAssertions();
      const next = generatedArmy({
        army: emptyArmy,
        cards: tempCommandCards,
        mode,
        random: createSeededRandom(7),
        unitTypes: tempUnits,
      });

      const checked = validateArmyForMode(orEmpty(next), mode);

      expect(checked.success).toBe(true);
    },
    5000,
  );

  it('keeps the id and the name of the draft', () => {
    expect.hasAssertions();
    const next = generatedArmy({
      army: emptyArmy,
      cards: tempCommandCards,
      mode: 'standard',
      random: createSeededRandom(7),
      unitTypes: tempUnits,
    });

    expect(next?.id).toBe('3f2b8c1e-5d4a-4e6b-9a7c-1d2e3f4a5b6c');
    expect(next?.name).toBe('My army');
  }, 5000);

  it('answers nothing when the catalog cannot make a list', () => {
    expect.hasAssertions();
    const next = generatedArmy({
      army: emptyArmy,
      cards: [],
      mode: 'standard',
      random: createSeededRandom(7),
      unitTypes: [],
    });

    expect(next).toBeUndefined();
  }, 5000);
});
