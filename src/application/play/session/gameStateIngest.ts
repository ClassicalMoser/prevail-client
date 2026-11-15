import type {
  GameModeName,
  GameState,
} from '@classicalmoser/prevail-rules/domain';

// TODO(composition): the three functions below are one-line forwards to `core.setSubscribedGame` and `core.ingestGameState`, which `GameStateStore` already names. Settle by passing those two writers to `watchSeatStream` and `seatStreamSession` directly, and dropping this file.
/**
 * One snapshot on its way into the core store; the same shape as
 * `GameStateIngest`.
 */
interface GameStateIngestChange {
  /** The game the state is of. */
  gameId: string;
  /**
   * The game's mode; the seat takes it from the route, since a snapshot carries
   * none.
   */
  gameMode: GameModeName;
  /** The state to show. */
  gameState: GameState;
}

/**
 * The two core-store writers a seat session may use, and nothing else.
 * `useSeatPlaySession` fills them from `core`.
 */
interface GameStateIngestPorts {
  /** Follow this game; a different one empties the board. */
  setSubscribedGame: (gameId: string, gameMode: GameModeName) => void;
  /** Show this state. */
  ingest: (change: GameStateIngestChange) => void;
}

/** Bind the store to a route id before the first snapshot arrives. */
function subscribeRouteGame(
  ports: GameStateIngestPorts,
  gameId: string,
  gameMode: GameModeName,
): void {
  // The page follows the route's game before any state arrives, so a snapshot
  // for another game is not mixed into this board.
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
  // The seat's snapshot becomes the state shown, under the route's game.
  const change: GameStateIngestChange = { gameId, gameMode, gameState };
  ports.ingest(change);
}

/** Folded mid-round event → ingest (subscription already set). */
function ingestFoldedGameState(
  ports: GameStateIngestPorts,
  change: GameStateIngestChange,
): void {
  // The state after one more event becomes the state shown.
  ports.ingest(change);
}

export {
  type GameStateIngestChange,
  type GameStateIngestPorts,
  subscribeRouteGame,
  ingestSeatSnapshot,
  ingestFoldedGameState,
};
