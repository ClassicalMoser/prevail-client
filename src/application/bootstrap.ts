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
  const small = gameMode === 'tutorial' || gameMode === 'mini';
  return {
    id: TEMP_STUB_GAME_ID,
    whitePlayer: TEMP_STUB_WHITE_PLAYER,
    blackPlayer: TEMP_STUB_BLACK_PLAYER,
    whiteArmy: small ? whiteMiniStarterArmy : whiteStandardStarterArmy,
    blackArmy: small ? blackMiniStarterArmy : blackStandardStarterArmy,
  };
}

interface Core {
  startNewGame: (gameMode: GameModeName) => Promise<void>;
  handlePlayerChoiceSubmission: (
    gameId: string,
    gameMode: GameModeName,
    playerChoice: PlayerChoiceEvent,
  ) => Promise<PortResponse<void>>;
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
  const game = createGameStateProjections(gameStateStore);

  const startNewGame = async (gameMode: GameModeName): Promise<void> => {
    gameStateStore.setSubscribedGame(TEMP_STUB_GAME_ID, gameMode);
    await engine.startNewGame(gameMode, localGameFor(gameMode));
  };

  return {
    startNewGame,
    handlePlayerChoiceSubmission: engine.handlePlayerChoiceSubmission,
    setSubscribedGame: gameStateStore.setSubscribedGame,
    ingestGameState: gameStateStore.ingest,
    game,
  };
};

export { type Core, createCore };
