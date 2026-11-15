import { gameModeNames } from '@classicalmoser/prevail-rules/domain';
import type { GameModeName } from '@classicalmoser/prevail-rules/domain';

// TODO(composition): a player-facing label living in `authoring`; `@labels`
// exists for these. `application` also holds `hostedGameModeChoices`, which
// repeats these words (per the 2026-11-14 assessment).
// The four modes of §3.1.3.
const MODE_LABELS: Record<GameModeName, string> = {
  tutorial: 'Tutorial',
  mini: 'Mini',
  standard: 'Standard',
  epic: 'Epic',
};

// TODO(composition): the same helper is in `gameState/phaseSummary` and
// `labels/playerChoiceTitle`; see the mark on `gameModeLabel` for why it
// should go, not be shared.
function titleCaseCamel(value: string): string {
  // A camelCase key is split before each capital, so words come apart.
  const spaced = value.replaceAll(/(?<capital>[A-Z])/gu, ' $<capital>');

  // The first letter is capitalised so the result reads as a title.
  const titled = spaced.replace(/^./u, (character) => character.toUpperCase());

  // The caller gets spaced words, not a key.
  return titled;
}

/**
 * Player-facing game mode name.
 * Known modes use the table. An unknown key is spaced from camelCase.
 */
// TODO(wrong): takes a `string` and invents a title-cased label for a mode it
// does not know, a plausible fallback DESIGN forbids. It should take the
// rules' `GameModeName` and index `MODE_LABELS` directly, so an unknown mode
// is a type error. The loop below exists only to narrow a `string` to
// `GameModeName` and goes with the fix. Callers: the armies page, the army
// editor page and the play lobby, each with a mode that came from a
// `GameModeName` list or the contracts' mode string.
function gameModeLabel(mode: string): string {
  // A mode the rules know gets the name the game uses for it (§3.1.3).
  for (const name of gameModeNames) {
    if (name === mode) {
      const label = MODE_LABELS[name];

      // The caller gets the mode's written name.
      return label;
    }
  }

  // A mode outside the list is spaced into words rather than refused.
  const fallback = titleCaseCamel(mode);

  // The caller gets a guessed name.
  return fallback;
}

export { gameModeLabel };
