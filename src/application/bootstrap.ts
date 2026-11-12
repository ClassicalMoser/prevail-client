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
import { createEngine } from '@domain';
import type { GameStateChange, PortResponse } from '@domain';
import { createGameStateProjections } from './gameState';
import type { GameStateProjections } from './gameState';
import { createEngineServices } from './repositories';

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
): Parameters<ReturnType<typeof createEngine>['startNewGame']>[1] {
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

const createCore = (): Core => {
  const { ports, gameStateStore } = createEngineServices();
  const engine = createEngine(ports);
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
