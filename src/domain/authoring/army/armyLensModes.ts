import { gameModeNames } from '@classicalmoser/prevail-rules/domain';
import type { GameModeName } from '@classicalmoser/prevail-rules/domain';

/**
 * A mode the army editor can check a draft against.
 * Tutorial is a scripted game, not an army.
 */
type ArmyLensMode = Exclude<GameModeName, 'tutorial'>;

// The modes an army can be built for, in the rules' order. Only `armyLensModes`
// calls it, once. The loop narrows each name so no cast is needed.
function collectArmyLensModes(): readonly ArmyLensMode[] {
  const modes: ArmyLensMode[] = [];
  for (const name of gameModeNames) {
    // The tutorial is a scripted game, so it has no army to build (§3.1.3 lists
    // its cost limit as none).
    if (name === 'tutorial') {
      continue;
    }
    modes.push(name);
  }

  // The caller gets every mode but the tutorial.
  return modes;
}

// The modes the armies list and the army editor offer as lenses on an army.
const armyLensModes = collectArmyLensModes();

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
