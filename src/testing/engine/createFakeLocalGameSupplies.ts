import { defaultRandom } from '@classicalmoser/prevail-rules/domain';
import {
  blackMiniStarterArmy,
  whiteMiniStarterArmy,
} from '@classicalmoser/prevail-rules/sampleValues';
import type { LocalGameSupplies } from '@ports';

/**
 * The local game's random source and armies in a test: the real random source
 * and the rules' mini starter armies for every mode, which is enough for a
 * spec that starts a game and does not vary the armies.
 */
function createFakeLocalGameSupplies(): LocalGameSupplies {
  // The mini armies fit the small board a spec starts on; a mode that wants
  // the standard armies is not what these specs vary.
  const supplies: LocalGameSupplies = {
    random: defaultRandom,
    armiesFor: () => ({
      whiteArmy: whiteMiniStarterArmy,
      blackArmy: blackMiniStarterArmy,
    }),
  };

  // The caller gets supplies for one test.
  return supplies;
}

export { createFakeLocalGameSupplies };
