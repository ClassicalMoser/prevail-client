import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import { playerSideLabel } from './playerSideLabel';

/**
 * Who holds initiative, by side.
 * Empty until the round has a side. The same sentence for a seat and a spectator.
 */
function initiativeLabel(initiative?: PlayerSide): string {
  if (initiative === undefined) {
    return '';
  }
  const label = `${playerSideLabel(initiative)} has initiative`;
  return label;
}

export { initiativeLabel };
