import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import commanderBlack from '../../assets/Icons/commander-black.svg';
import commanderWhite from '../../assets/Icons/commander-white.svg';

/**
 * Commander marker for a side. The two seats use the two side icons.
 * Alt text stays empty: the cell's accessible name already says "commander".
 */
function commanderIconSrc(side: PlayerSide): string {
  const src = side === 'white' ? commanderWhite : commanderBlack;
  return src;
}

export { commanderIconSrc };
