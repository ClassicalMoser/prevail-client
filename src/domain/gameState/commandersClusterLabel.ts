// TODO(composition): a player-facing label living in `gameState`; `@labels`
// exists for these. Move with `playerSideLabel` and `initiativeLabel` once
// the owner is decided.
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import { playerSideLabel } from './playerSideLabel';

/** Accessible name for commander icons on a board cell. */
// Only `boardCellAccessibleName` calls it, when a cell holds a commander.
function commandersClusterLabel(commanders: readonly PlayerSide[]): string {
  // Each commander is named by its side, since a commander has no other
  // identity on the board (§2.2.2).
  const names = commanders.map((side) => playerSideLabel(side));

  // Both sides may stand in one cell, so the names are joined.
  const joined = names.join(' and ');

  // One commander is singular; two are not.
  const noun = commanders.length === 1 ? 'commander' : 'commanders';
  const label = `${joined} ${noun}`;

  // The caller gets the phrase a listener hears for the cell's commanders.
  return label;
}

export { commandersClusterLabel };
