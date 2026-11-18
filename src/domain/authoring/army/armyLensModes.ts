import type { GameModeName } from '@classicalmoser/prevail-rules/domain';

/**
 * The modes the armies list and the army editor offer as lenses on an army,
 * in the rules' order. The client's own list: the tutorial is a scripted
 * game, so it has no army to build (§3.1.3 lists its cost limit as none).
 * Each name must be a rules mode.
 */
const armyLensModes = [
  'mini',
  'standard',
  'epic',
] as const satisfies readonly GameModeName[];

/** A mode the army editor can check a draft against. */
type ArmyLensMode = (typeof armyLensModes)[number];

/** True when a select value is a mode the army editor displays. */
// TODO(composition): exported through the barrel but nothing outside this
// folder calls it (searched application and interface). If no select needs to
// narrow a string, it is dead.
function isArmyLensMode(value: string): value is ArmyLensMode {
  for (const name of armyLensModes) {
    if (name === value) {
      return true;
    }
  }

  // The value is the tutorial or not a mode at all.
  return false;
}

export { type ArmyLensMode, armyLensModes, isArmyLensMode };
