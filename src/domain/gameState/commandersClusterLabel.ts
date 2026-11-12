import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import { playerSideLabel } from './playerSideLabel';

/** Accessible name for commander icons on a board cell. */
function commandersClusterLabel(commanders: readonly PlayerSide[]): string {
  const names = commanders.map((side) => playerSideLabel(side));
  const joined = names.join(' and ');
  const noun = commanders.length === 1 ? 'commander' : 'commanders';
  const label = `${joined} ${noun}`;
  return label;
}

export { commandersClusterLabel };
