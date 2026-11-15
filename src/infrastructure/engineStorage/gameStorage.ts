import type {
  Game,
  GameModeName,
  GameState,
} from '@classicalmoser/prevail-rules/domain';
import type { GameStorage, PortResponse } from '@ports';

/**
 * Replace `existing.gameState` with the next snapshot.
 * A stored {@link Game} is the authoritative record, so only an authoritative
 * state may replace its state. Any other visibility returns undefined.
 *
 * @param existing - The stored game.
 * @param gameState - The next state, at any visibility.
 * @returns The game with its state replaced, or undefined on a visibility mismatch.
 */
// TODO(composition): re-implements `createInMemoryGameStorage` from `@classicalmoser/prevail-rules/application`. Compared: the rules' `getGame` answers `{ result: true, data: undefined }` for a missing game and ignores the mode; this one answers `result: false` for a missing game and for a mode mismatch. The rules' `saveNewGame` overwrites a duplicate id; this refuses. Both refuse a state that is not authoritative in `updateGameState`.
function gameWithState(existing: Game, gameState: GameState): Game | undefined {
  // The stored game is the full record, so a seat's partial view must not
  // replace it.
  if (gameState.visibility !== 'authoritative') {
    return undefined;
  }
  const next: Game = { ...existing, gameState };

  // The caller gets the game with its state replaced.
  return next;
}

/**
 * In-memory {@link GameStorage}.
 * The local engine's record of its game, kept in a `Map`. Caller: composition,
 * through `createEngineStorage`.
 * A new map is allocated per call. Mount the result once with the engine.
 */
function createGameStorage(): GameStorage {
  const games = new Map<string, Game>();

  /**
   * Get a game from the storage.
   * @param gameId - The ID of the game to get.
   * @param gameMode - The type of the game to get.
   * @returns The game if it exists and is of the correct type, otherwise an error.
   */
  const getGame = async (
    gameId: string,
    gameMode: GameModeName,
  ): Promise<PortResponse<Game>> => {
    const foundGame = games.get(gameId);

    // TODO(wrong): a missing game is a fault here but an ordinary `data: undefined` in the rules' store, and the mismatch refusal below has no counterpart there. If the engine's `getGame` expects the rules' answer, the two disagree. What would settle it: read how `getGame` in `@application/composable` treats `result: false`, then pick one.
    if (foundGame === undefined) {
      const missing: PortResponse<Game> = {
        result: false,
        errorReason: 'Game not found',
      };

      // The engine is told there is no such game.
      return missing;
    }

    // The game was saved for another mode, so it is refused.
    if (foundGame.gameMode !== gameMode) {
      const mismatch: PortResponse<Game> = {
        result: false,
        errorReason: 'Game type mismatch',
      };

      // The engine is told the mode is wrong.
      return mismatch;
    }
    const found: PortResponse<Game> = { result: true, data: foundGame };

    // The engine gets the stored game.
    return found;
  };

  /**
   * Save a new game to the storage.
   * @param game - The game to save.
   * @returns The result of the operation.
   */
  const saveNewGame = async (game: Game): Promise<PortResponse<void>> => {
    // A game id is one game; a second save would silently replace it.
    if (games.has(game.id)) {
      const duplicate: PortResponse<void> = {
        result: false,
        errorReason: 'Game already exists',
      };

      // The engine is told the id is taken.
      return duplicate;
    }
    games.set(game.id, game);
    const saved: PortResponse<void> = { result: true, data: undefined };

    // The engine is told the game is stored.
    return saved;
  };

  /**
   * Update the state of a game in the storage.
   * @param gameId - The ID of the game to update.
   * @param gameState - The new state of the game.
   * @returns The result of the operation.
   */
  const updateGameState = async (
    gameId: string,
    gameState: GameState,
  ): Promise<PortResponse<void>> => {
    // Only a game that was saved can have its state updated.
    const existing = games.get(gameId);
    if (existing === undefined) {
      const missing: PortResponse<void> = {
        result: false,
        errorReason: 'Game not found',
      };

      // The engine is told there is no such game.
      return missing;
    }
    const next = gameWithState(existing, gameState);
    if (next === undefined) {
      const mismatch: PortResponse<void> = {
        result: false,
        errorReason: 'Game state visibility mismatch',
      };

      // The engine is told the state was not authoritative.
      return mismatch;
    }
    games.set(gameId, next);
    const updated: PortResponse<void> = { result: true, data: undefined };

    // The engine is told the new state is stored.
    return updated;
  };

  const storage: GameStorage = {
    getGame,
    saveNewGame,
    updateGameState,
  };
  return storage;
}

export { createGameStorage };
