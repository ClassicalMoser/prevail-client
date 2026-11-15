import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';

// Reads the route's side segment. Find, not get: `undefined` for any other
// text, which `PlayPage` shows as a dead end. Caller: `PlayPage`.
function parseSide(raw: string): PlayerSide | undefined {
  // The two seats the rules know are the only ones a table has (§1).
  if (raw === 'white' || raw === 'black') {
    // The caller gets the side as a rules value.
    return raw;
  }

  // A mistyped address is not a seat.
  return undefined;
}

export { parseSide };
