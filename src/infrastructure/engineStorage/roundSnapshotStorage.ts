import type { GameState } from '@classicalmoser/prevail-rules/domain';
import type { PortResponse, RoundSnapshotStorage } from '@ports';
import { composeRoundKey } from './composeRoundKey';

// TODO(composition): re-implements `createInMemoryRoundSnapshotStorage` from `@classicalmoser/prevail-rules/application`. Compared: same answers for get and save (a missing snapshot is `data: undefined`, never a fault); only the key differs (`::` here, `/` there), which no caller sees.
/**
 * In-memory {@link RoundSnapshotStorage}, keyed by game and round.
 * The local engine keeps the state each round began from here, in a `Map`.
 * A new map is allocated per call. Mount the result once with the engine.
 */
function createRoundSnapshotStorage(): RoundSnapshotStorage {
  const snapshots = new Map<string, GameState>();

  /**
   * Load the persisted end-of-round {@link GameState} for a round, if any.
   */
  const getRoundSnapshot = async (
    gameId: string,
    roundNumber: number,
  ): Promise<PortResponse<GameState | undefined>> => {
    const key = composeRoundKey(gameId, roundNumber);
    // A round with no snapshot is an ordinary answer, not a fault.
    const stored = snapshots.get(key);
    if (stored === undefined) {
      const missing: PortResponse<GameState | undefined> = {
        result: true,
        data: undefined,
      };

      // The engine is told there is nothing stored for the round.
      return missing;
    }
    const found: PortResponse<GameState | undefined> = {
      result: true,
      data: stored,
    };

    // The engine gets the state the round began from.
    return found;
  };

  /**
   * Persist the game state at the end of a round.
   */
  const saveRoundSnapshot = async (
    gameId: string,
    roundNumber: number,
    gameState: GameState,
  ): Promise<PortResponse<void>> => {
    // A later save for the same round replaces the earlier one.
    const key = composeRoundKey(gameId, roundNumber);
    snapshots.set(key, gameState);
    const saved: PortResponse<void> = { result: true, data: undefined };

    // The engine is told the snapshot is stored.
    return saved;
  };

  const storage: RoundSnapshotStorage = {
    getRoundSnapshot,
    saveRoundSnapshot,
  };
  return storage;
}

export { createRoundSnapshotStorage };
