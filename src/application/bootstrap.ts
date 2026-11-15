import { createGameRunner } from '@classicalmoser/prevail-rules/application';
import type { GameRunner } from '@classicalmoser/prevail-rules/application';
import { defaultRandom } from '@classicalmoser/prevail-rules/domain';
import type {
  GameModeName,
  PlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import {
  blackMiniStarterArmy,
  blackStandardStarterArmy,
  whiteMiniStarterArmy,
  whiteStandardStarterArmy,
} from '@classicalmoser/prevail-rules/sampleValues';
import type {
  EnginePorts,
  EngineStorage,
  GameStateChange,
  PortResponse,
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
 * The local game between the two starter armies. Modes on the small board
 * (tutorial, mini) take the mini armies; the rest take the standard ones.
 */
function localGameFor(
  gameMode: GameModeName,
): Parameters<GameRunner['startNewGame']>[1] {
  // The small board (§2.1.3) is the tutorial's and the mini game's, and its
  // armies are sized for it; the other modes need the standard armies.
  const small = gameMode === 'tutorial' || gameMode === 'mini';

  // The caller gets a fixed game: stub ids and the two starter armies. There
  // is no lobby for the local game, so the ids need no uniqueness.
  return {
    id: TEMP_STUB_GAME_ID,
    whitePlayer: TEMP_STUB_WHITE_PLAYER,
    blackPlayer: TEMP_STUB_BLACK_PLAYER,
    whiteArmy: small ? whiteMiniStarterArmy : whiteStandardStarterArmy,
    blackArmy: small ? blackMiniStarterArmy : blackStandardStarterArmy,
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
  // TODO(composition): no caller in src/ uses `handlePlayerChoiceSubmission`; the local page starts a game and reads it but never submits a choice through the core. Settle by removing it, or by giving the local game a way to play.
  /** Hand the engine a player's choice; answers the engine's verdict. */
  handlePlayerChoiceSubmission: (
    gameId: string,
    gameMode: GameModeName,
    playerChoice: PlayerChoiceEvent,
  ) => Promise<PortResponse<void>>;
  /** Say which game the store should accept snapshots for. */
  setSubscribedGame: (gameId: string, gameMode: GameModeName) => void;
  /** Sole client write path for authoritative snapshots (engine today; future WS later). */
  ingestGameState: (change: GameStateChange) => void;
  /** Reactive projections of the subscribed game. */
  game: GameStateProjections;
}

/**
 * Build the local game core on the storage composition hands in.
 * Application owns the rest of what the rules engine needs: the store that
 * listens for each new state, and the random source.
 */
// What the core owns: the game store (written only by the engine's subscriber
// and `ingestGameState`) and the engine on the storage it is given. It lives
// as long as the app, since `CoreProvider` makes it once at mount.
// TODO(composition): `defaultRandom` and the starter armies from `prevail-rules/sampleValues` are chosen here, in application; which random source and which armies a game uses is wiring that composition should hand in, as it does the storage. Settle by passing both in, or by naming why application owns them.
const createCore = (storage: EngineStorage): Core => {
  // The authoritative state the page reads; the engine pushes each new state into it.
  const gameStateStore = createGameStateStore();
  const ports: EnginePorts = {
    ...storage,
    gameStateSubscribers: [gameStateStore.engineSubscriber],
    // A played game draws for real; only a recorded flow fixes the source.
    random: defaultRandom,
  };
  const engine = createGameRunner(ports);

  // What the pages read of the game: board, cells, outcome, all derived from
  // the store, so a new snapshot redraws them without any copying here.
  const game = createGameStateProjections(gameStateStore);

  const startNewGame = async (gameMode: GameModeName): Promise<void> => {
    // The store is told which game to expect before it starts, so the first
    // snapshot the engine pushes is accepted rather than refused as foreign.
    gameStateStore.setSubscribedGame(TEMP_STUB_GAME_ID, gameMode);
    await engine.startNewGame(gameMode, localGameFor(gameMode));
  };

  // The caller gets the engine's start and submit calls, the store's two
  // writers, and the read-only projections of the game.
  return {
    startNewGame,
    handlePlayerChoiceSubmission: engine.handlePlayerChoiceSubmission,
    setSubscribedGame: gameStateStore.setSubscribedGame,
    ingestGameState: gameStateStore.ingest,
    game,
  };
};

export { type Core, createCore };
