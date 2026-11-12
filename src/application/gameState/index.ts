import {
  boardSpaceToCellView,
  boardUnitView,
  projectBoardCells,
  unitInstanceLabel,
  gameOutcomeDetail,
  gameOutcomeFromState,
  gameOutcomeHeadline,
  phaseLabel,
  initiativeLabel,
  playerSideLabel,
  unitMarkTemplate,
  unitFacingLabel,
  commandersClusterLabel,
  boardCellAccessibleName,
  boardCoordinateLabel,
  everyUnitFacing,
} from '@gameState';
import type {
  BoardCellView,
  BoardUnitView,
  GameOutcome,
  PhaseSummary,
  UnitMarkTemplate,
} from '@gameState';
import { createGameStateStore, plainGameState } from './gameStateStore';
import type { GameStateIngest, GameStateStore } from './gameStateStore';
import { createGameStateProjections } from './projections';
import type { GameStateProjections } from './projections';

export {
  type BoardCellView,
  type BoardUnitView,
  type UnitMarkTemplate,
  boardSpaceToCellView,
  boardUnitView,
  projectBoardCells,
  unitInstanceLabel,
  unitMarkTemplate,
  type GameOutcome,
  gameOutcomeDetail,
  gameOutcomeFromState,
  gameOutcomeHeadline,
  type GameStateIngest,
  type GameStateStore,
  createGameStateStore,
  plainGameState,
  type GameStateProjections,
  type PhaseSummary,
  createGameStateProjections,
  phaseLabel,
  initiativeLabel,
  playerSideLabel,
  unitFacingLabel,
  commandersClusterLabel,
  boardCellAccessibleName,
  boardCoordinateLabel,
  everyUnitFacing,
};
