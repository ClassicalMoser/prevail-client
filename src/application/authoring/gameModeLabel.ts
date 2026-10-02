import { gameModeNames } from '@classicalmoser/prevail-rules/domain';
import type { GameModeName } from '@classicalmoser/prevail-rules/domain';

const MODE_LABELS: Record<GameModeName, string> = {
  tutorial: 'Tutorial',
  mini: 'Mini',
  standard: 'Standard',
  epic: 'Epic',
};

function titleCaseCamel(value: string): string {
  const spaced = value.replaceAll(/([A-Z])/gu, ' $1');
  const titled = spaced.replace(/^./u, (character) => character.toUpperCase());
  return titled;
}

/**
 * Player-facing game mode name.
 * Known modes use the table. An unknown key is spaced from camelCase.
 */
function gameModeLabel(mode: string): string {
  for (const name of gameModeNames) {
    if (name === mode) {
      const label = MODE_LABELS[name];
      return label;
    }
  }
  const fallback = titleCaseCamel(mode);
  return fallback;
}

export { gameModeLabel };
