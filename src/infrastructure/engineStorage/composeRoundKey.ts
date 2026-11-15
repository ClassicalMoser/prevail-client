/** Map key for per-round data (event streams, round snapshots, etc.). */
function composeRoundKey(gameId: string, roundNumber: number): string {
  // One game has one stream and one snapshot per round, so the game id and
  // the round number together name the entry.
  const key = `${gameId}::${roundNumber}`;

  // The caller gets the key for the maps in the stores that call it.
  return key;
}

export { composeRoundKey };
