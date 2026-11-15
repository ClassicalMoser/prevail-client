import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';

// TODO(composition): a player-facing label living in `gameState`; `@labels`
// exists for these. It is also the base the other labels here build on, so it
// moves first.
/** Player-facing side name. The enum key stays in the rules types. */
function playerSideLabel(side: PlayerSide): string {
  // Colours are the sides' names in the game (§3.3.2).
  if (side === 'white') {
    const label = 'White';

    // The caller gets the first side's word.
    return label;
  }
  const label = 'Black';

  // The caller gets the second side's word.
  return label;
}

export { playerSideLabel };
