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

/** Player-facing game mode name (§3.1.3). */
function gameModeLabel(mode: GameModeName): string {
  // Every mode the rules know has the name the game uses for it.
  return MODE_LABELS[mode];
}

export { gameModeLabel };
