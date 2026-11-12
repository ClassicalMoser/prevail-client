import type {
  GameModeName,
  GameState,
} from '@classicalmoser/prevail-rules/domain';

interface GameStateIngestChange {
  gameId: string;
  gameMode: GameModeName;
  gameState: GameState;
}

interface GameStateIngestPorts {
  setSubscribedGame: (gameId: string, gameMode: GameModeName) => void;
  ingest: (change: GameStateIngestChange) => void;
}

/** Bind the store to a route id before the first snapshot arrives. */
function subscribeRouteGame(
  ports: GameStateIngestPorts,
  gameId: string,
  gameMode: GameModeName,
): void {
  ports.setSubscribedGame(gameId, gameMode);
}

/**
 * Seat snapshot → ingest. The snapshot is a bare state, so the route's id and
 * mode (already bound by {@link subscribeRouteGame}) say which game it is for.
 */
function ingestSeatSnapshot(
  ports: GameStateIngestPorts,
  gameId: string,
  gameMode: GameModeName,
  gameState: GameState,
): void {
  const change: GameStateIngestChange = { gameId, gameMode, gameState };
  ports.ingest(change);
}

/** Folded mid-round event → ingest (subscription already set). */
function ingestFoldedGameState(
  ports: GameStateIngestPorts,
  change: GameStateIngestChange,
): void {
  ports.ingest(change);
}

export {
  type GameStateIngestChange,
  type GameStateIngestPorts,
  subscribeRouteGame,
  ingestSeatSnapshot,
  ingestFoldedGameState,
};
