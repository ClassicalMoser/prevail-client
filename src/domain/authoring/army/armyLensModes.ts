import { gameModeNames } from '@classicalmoser/prevail-rules/domain';
import type { GameModeName } from '@classicalmoser/prevail-rules/domain';

/**
 * A mode the army editor can check a draft against.
 * Tutorial is a scripted game, not an army.
 */
type ArmyLensMode = Exclude<GameModeName, 'tutorial'>;

function collectArmyLensModes(): readonly ArmyLensMode[] {
  const modes: ArmyLensMode[] = [];
  for (const name of gameModeNames) {
    if (name === 'tutorial') {
      continue;
    }
    modes.push(name);
  }
  return modes;
}

const armyLensModes = collectArmyLensModes();

/** True when a select value is a mode the army editor displays. */
function isArmyLensMode(value: string): value is ArmyLensMode {
  for (const name of armyLensModes) {
    if (name === value) {
      return true;
    }
  }
  return false;
}

export { type ArmyLensMode, armyLensModes, isArmyLensMode };
