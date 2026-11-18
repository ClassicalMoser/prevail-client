import type {
  Board,
  CardState,
  GameState,
  PlayerSide,
  UnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';
import {
  projectBoardCells,
  gameOutcomeFromState,
  phaseLabel,
  phaseSummaryFromState,
  playerSideLabel,
} from '@gameState';
import type { BoardCellView, GameOutcome, PhaseSummary } from '@gameState';
import type { GameStateStore } from './gameStateStore';

/**
 * What `core.game` offers a page: read-only views of the subscribed game. All
 * are `undefined` or empty before a snapshot arrives. Built by
 * `createGameStateProjections`; nothing here writes.
 */
interface GameStateProjections {
  /** The authoritative state, as the store holds it. */
  state: Accessor<GameState | undefined>;
  /** The board, for the rules readers that take one. */
  board: Accessor<Board | undefined>;
  /** Each cell as the board draws it, by coordinate. */
  boardCells: Accessor<Readonly<Partial<Record<string, BoardCellView>>>>;
  /** The round in play (§4). */
  roundNumber: Accessor<number | undefined>;
  /** The side with initiative this round (§4.1.5). */
  initiative: Accessor<PlayerSide | undefined>;
  /** Player-facing initiative. `undefined` until a game is loaded. */
  initiativeLabel: Accessor<string | undefined>;
  /** Which phase and step the game is in. */
  phaseSummary: Accessor<PhaseSummary | undefined>;
  /** Player-facing phase line, including the empty-state dash. */
  phaseLabel: Accessor<string>;
  /** Every card's place: hand, in play, played, discard (§10.1). */
  cardState: Accessor<CardState | undefined>;
  /** Units held off the board. */
  reservedUnits: Accessor<UnitInstance[] | undefined>;
  /** Units removed from the battle for good (§9.3.1). */
  routedUnits: Accessor<UnitInstance[] | undefined>;
  /** Sides whose commander has been defeated (§4.2.8). */
  lostCommanders: Accessor<PlayerSide[] | undefined>;
  /** Endgame status from {@link GameState.winner} / pending game-over checks. */
  outcome: Accessor<GameOutcome>;
  /** Whether a snapshot has arrived, so a page can tell loading from empty. */
  hasGameState: Accessor<boolean>;
}

/**
 * Read-only accessors derived from the authoritative {@link GameStateStore}.
 * Display strings are computed here so a view renders them as given.
 */
const createGameStateProjections = (
  store: GameStateStore,
): GameStateProjections => {
  // The store's accessor is passed on as it is, so every view below reads the
  // game through one place. It is a plain read, not a memo, so a fold that
  // keeps the same proxy is still seen (see `createGameStateStore`).
  const state = store.state;

  // The board is cut from the game once, so the cell view and the rules readers
  // share it.
  const board: Accessor<Board | undefined> = createMemo(
    () => state()?.boardState,
  );

  // Each cell is built for drawing here and not in the page, so a cell's chips
  // and accessible name are the same wherever it is shown.
  const boardCells = createMemo(() => projectBoardCells(board()));

  const roundNumber = createMemo(() => state()?.currentRoundState.roundNumber);

  const initiative = createMemo(() => state()?.currentInitiative);

  const initiativeLabel = createMemo(() => {
    const side = initiative();
    // No game loaded, so no side holds initiative to name.
    if (side === undefined) {
      return;
    }
    const label = playerSideLabel(side);
    // The side's name as the player reads it.
    return label;
  });

  const phaseSummary = createMemo(() => {
    const current = state();
    // No game loaded, so there is no phase.
    if (current === undefined) {
      return;
    }
    const summary = phaseSummaryFromState(current);
    // Where the game is in the round (§4), for the header and the rail.
    return summary;
  });

  // The header's phase line, with a dash when no game is loaded.
  const labeledPhase = createMemo(() =>
    phaseLabel(state()?.currentRoundState.currentPhaseState),
  );

  const cardState = createMemo(() => state()?.cardState);

  const reservedUnits = createMemo(() => state()?.reservedUnits);

  const routedUnits = createMemo(() => state()?.routedUnits);

  const lostCommanders = createMemo(() => state()?.lostCommanders);

  // Who has won or lost and why (§11), so the page can show the end.
  const outcome = createMemo(() => gameOutcomeFromState(state()));

  const hasGameState = createMemo(() => state() !== undefined);

  // The page reads these views and has no way to change the game.
  const projections: GameStateProjections = {
    state,
    board,
    boardCells,
    roundNumber,
    initiative,
    initiativeLabel,
    phaseSummary,
    phaseLabel: labeledPhase,
    cardState,
    reservedUnits,
    routedUnits,
    lostCommanders,
    outcome,
    hasGameState,
  };
  return projections;
};

export { type GameStateProjections, createGameStateProjections };
