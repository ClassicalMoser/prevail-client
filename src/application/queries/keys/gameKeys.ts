/** Hierarchical query keys for server games. */
// TODO(wrong): no hook uses `gameKeys`; the game mutations cache nothing and invalidate nothing. Settle by removing it, or by giving a games query its key.
export const gameKeys = {
  /** The key a games query would use; none exists yet. */
  all: ['games'] as const,
};
