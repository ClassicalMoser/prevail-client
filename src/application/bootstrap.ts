import { createGameRunner } from '@classicalmoser/prevail-rules/application';
import type { GameRunner } from '@classicalmoser/prevail-rules/application';
import type { GameModeName } from '@classicalmoser/prevail-rules/domain';
import type {
  EnginePorts,
  EngineStorage,
  GameStateChange,
  LocalGameSupplies,
} from '@ports';
import { createGameStateProjections, createGameStateStore } from './gameState';
import type { GameStateProjections } from './gameState';

/**
 * Must match the game id used when creating a game (see prevail-rules `startNewGame`).
 * Subscriber is set before `startNewGame` so the first persisted state push matches
 * `gameId` / `gameMode` in {@link EnginePorts.gameStateSubscribers}.
 */
const TEMP_STUB_GAME_ID = '00000000-0000-0000-0000-000000000000';
const TEMP_STUB_WHITE_PLAYER = '00000000-0000-4000-8000-000000000001';
const TEMP_STUB_BLACK_PLAYER = '00000000-0000-4000-8000-000000000002';

/**
 * The local game for a mode: the stub ids and the two armies composition
 * supplies for it. Which armies suit which mode is the supplier's choice, not
 * application's.
 */
function localGameFor(
  gameMode: GameModeName,
  supplies: LocalGameSupplies,
): Parameters<GameRunner['startNewGame']>[1] {
  // The armies for this mode, as composition chose them.
  const { whiteArmy, blackArmy } = supplies.armiesFor(gameMode);

  // The caller gets a fixed game: stub ids and the supplied armies. There
  // is no lobby for the local game, so the ids need no uniqueness.
  return {
    id: TEMP_STUB_GAME_ID,
    whitePlayer: TEMP_STUB_WHITE_PLAYER,
    blackPlayer: TEMP_STUB_BLACK_PLAYER,
    whiteArmy,
    blackArmy,
  };
}

/**
 * The local game: the rules engine on its storage, and the projections of the
 * one game it holds. Made once by `createCore` and read through `useCore` by
 * the home page's tutorial board and the local play page.
 */
interface Core {
  /** Start the local game for a mode, on the small or the standard armies. */
  startNewGame: (gameMode: GameModeName) => Promise<void>;
  /** Say which game the store should accept snapshots for. */
  setSubscribedGame: (gameId: string, gameMode: GameModeName) => void;
  /** Sole client write path for authoritative snapshots (engine today; future WS later). */
  ingestGameState: (change: GameStateChange) => void;
  /** Reactive projections of the subscribed game. */
  game: GameStateProjections;
}

/**
 * Build the local game core on the storage and the supplies composition
 * hands in. Application owns the rest of what the rules engine needs: the
 * store that listens for each new state.
 */
// What the core owns: the game store (written only by the engine's subscriber
// and `ingestGameState`) and the engine on the storage it is given. It lives
// as long as the app, since `CoreProvider` makes it once at mount.
const createCore = (
  storage: EngineStorage,
  supplies: LocalGameSupplies,
): Core => {
  // The authoritative state the page reads; the engine pushes each new state into it.
  const gameStateStore = createGameStateStore();
  const ports: EnginePorts = {
    ...storage,
    gameStateSubscribers: [gameStateStore.engineSubscriber],
    // The source composition chose: a played game draws for real, and only a
    // recorded flow fixes it.
    random: supplies.random,
  };
  const engine = createGameRunner(ports);

  // What the pages read of the game: board, cells, outcome, all derived from
  // the store, so a new snapshot redraws them without any copying here.
  const game = createGameStateProjections(gameStateStore);

  const startNewGame = async (gameMode: GameModeName): Promise<void> => {
    // The store is told which game to expect before it starts, so the first
    // snapshot the engine pushes is accepted rather than refused as foreign.
    gameStateStore.setSubscribedGame(TEMP_STUB_GAME_ID, gameMode);
    await engine.startNewGame(gameMode, localGameFor(gameMode, supplies));
  };

  // The caller gets the engine's start call, the store's two
  // writers, and the read-only projections of the game.
  return {
    startNewGame,
    setSubscribedGame: gameStateStore.setSubscribedGame,
    ingestGameState: gameStateStore.ingest,
    game,
  };
};

export { type Core, createCore };
