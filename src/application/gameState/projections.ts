import type {
  Board,
  CommandCard,
  Coordinate,
  GameState,
  PlayerSide,
  UnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';
import { paintBoardCells } from '@board';
import type { BoardCellView } from '@board';
import { gameOutcomeFromState, phaseLabel } from '@gameState';
import type { GameOutcome } from '@gameState';
import { commandCardDescription } from '@cards';
import {
  cardEconomyFromState,
  gameLogFromState,
  playCardSlotsFromState,
  unitNamesInGame,
} from '@stateViews';
import type {
  CardEconomyView,
  GameLogEntry,
  PlayCardSlotsView,
} from '@stateViews';

/**
 * Read-only views of one game, whatever it comes from: the core store's
 * subscribed game (`core.game`), a bot-vs-bot watch, and later a replay. All
 * are `undefined` or empty before a state arrives. Built by
 * `createGameStateProjections`; nothing here writes.
 */
interface GameStateProjections {
  /** The state the views are read from, as given. */
  state: Accessor<GameState | undefined>;
  /** The board, for the rules readers that take one. */
  board: Accessor<Board | undefined>;
  /** Each cell as the board draws it, by coordinate. */
  boardCells: Accessor<Readonly<Partial<Record<Coordinate, BoardCellView>>>>;
  /** The round in play (§4). */
  roundNumber: Accessor<number | undefined>;
  /** The side with initiative this round (§4.1.5). */
  initiative: Accessor<PlayerSide | undefined>;
  /** Player-facing phase line, including the empty-state dash. */
  phaseLabel: Accessor<string>;
  /** Card counts in each place for each side (§10.1). */
  cardEconomy: Accessor<CardEconomyView>;
  /** The two cards in play this round (§4.1.2). */
  playCardSlots: Accessor<PlayCardSlotsView>;
  /**
   * A command card's text in words, naming the unit types it reaches from the
   * units in this game; what a face says to a reader who cannot see it.
   */
  describeCommandCard: Accessor<(card: CommandCard) => string>;
  /** What has happened, in words, oldest first: the game log's entries. */
  log: Accessor<GameLogEntry[]>;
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
 * Read-only accessors derived from one game's state. Display strings are
 * computed here so a view renders them as given. Every table builds its views
 * here, so a seat, a watch and a replay show a game the same way.
 *
 * @param state - The game's state; `undefined` before one arrives. Pass the
 *   store's accessor as it is, not a memo over it, so a fold that keeps the
 *   same proxy is still seen (see `createGameStateStore`).
 * @returns The views, each a memo over `state`
 */
const createGameStateProjections = (
  state: Accessor<GameState | undefined>,
): GameStateProjections => {
  // The board is cut from the game once, so the cell view and the rules readers
  // share it.
  const board: Accessor<Board | undefined> = createMemo(
    () => state()?.boardState,
  );

  // Each cell is built for drawing here and not in the page, so a cell's chips
  // and accessible name are the same wherever it is shown.
  const boardCells = createMemo(() => paintBoardCells({ state: state() }));

  const roundNumber = createMemo(() => state()?.currentRoundState.roundNumber);

  const initiative = createMemo(() => state()?.currentInitiative);

  // The header's phase line, with a dash when no game is loaded.
  const labeledPhase = createMemo(() => phaseLabel(state()));

  const cardEconomy = createMemo(() => cardEconomyFromState(state()));

  const playCardSlots = createMemo(() => playCardSlotsFromState(state()));

  // The game's unit names are read once per change, and every card is
  // described with them.
  const describeCommandCard = createMemo(() => {
    const names = unitNamesInGame(state());
    return (card: CommandCard): string => commandCardDescription(card, names);
  });

  // The log is read from the same state as everything else on the table, so a
  // seat, a watch and a replay list the same words.
  const log = createMemo(() => gameLogFromState(state()));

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
    phaseLabel: labeledPhase,
    cardEconomy,
    playCardSlots,
    describeCommandCard,
    log,
    routedUnits,
    lostCommanders,
    outcome,
    hasGameState,
  };
  return projections;
};

export { type GameStateProjections, createGameStateProjections };
