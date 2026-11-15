import { defaultRandom } from '@classicalmoser/prevail-rules/domain';
import type { GameModeName } from '@classicalmoser/prevail-rules/domain';
import {
  blackMiniStarterArmy,
  blackStandardStarterArmy,
  whiteMiniStarterArmy,
  whiteStandardStarterArmy,
} from '@classicalmoser/prevail-rules/sampleValues';
import type { LocalGameArmies, LocalGameSupplies } from '@ports';

/**
 * The starter armies for a mode. Modes on the small board (tutorial, mini)
 * take the mini armies; the rest take the standard ones.
 */
function armiesFor(gameMode: GameModeName): LocalGameArmies {
  // The small board (§2.1.3) is the tutorial's and the mini game's, and its
  // armies are sized for it; the other modes need the standard armies.
  const small = gameMode === 'tutorial' || gameMode === 'mini';

  // The caller gets the white and black armies for the mode.
  return {
    whiteArmy: small ? whiteMiniStarterArmy : whiteStandardStarterArmy,
    blackArmy: small ? blackMiniStarterArmy : blackStandardStarterArmy,
  };
}

/**
 * What the local game draws on: the rules package's real random source, and
 * the sample starter armies. The sample values are the stand-in catalog for
 * the local game until a real one is wired through, so the choice is made
 * here at the root and not in application.
 */
function createLocalGameSupplies(): LocalGameSupplies {
  // A played game draws for real; only a recorded flow fixes the source.
  const supplies: LocalGameSupplies = { random: defaultRandom, armiesFor };

  // The caller (`initializeAppDependencies`) hands these to `CoreProvider`.
  return supplies;
}

export { createLocalGameSupplies };
