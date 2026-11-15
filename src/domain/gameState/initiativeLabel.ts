import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import { playerSideLabel } from './playerSideLabel';

// TODO(composition): a player-facing label living in `gameState`; `@labels`
// exists for these. `application/gameState/projections` also exposes a memo
// named `initiativeLabel` that answers only the side's name ("White"), not
// this sentence; two things share the name. Compared: that memo returns
// `undefined` for an absent side, this returns an empty string.
/**
 * Who holds initiative, by side.
 * Empty until the round has a side. The same sentence for a seat and a spectator.
 */
function initiativeLabel(initiative?: PlayerSide): string {
  // Before the first round has a side there is nothing to say, and the mark
  // shows no text.
  if (initiative === undefined) {
    return '';
  }

  // Initiative decides who goes first in every phase (§4.1), so the player
  // is told which side holds it.
  const label = `${playerSideLabel(initiative)} has initiative`;

  // The caller gets the sentence the initiative mark shows.
  return label;
}

export { initiativeLabel };
