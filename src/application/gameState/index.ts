import {
  boardSpaceToCellView,
  boardUnitView,
  projectBoardCells,
  unitInstanceLabel,
} from './boardCellView';
import type { BoardCellView, BoardUnitView } from './boardCellView';
import {
  gameOutcomeDetail,
  gameOutcomeFromState,
  gameOutcomeHeadline,
} from './gameOutcome';
import type { GameOutcome } from './gameOutcome';
import { createGameStateStore, plainGameState } from './gameStateStore';
import type { GameStateIngest, GameStateStore } from './gameStateStore';
import { phaseLabel } from './phaseSummary';
import type { PhaseSummary } from './phaseSummary';
import { initiativeEdgeForSeat } from './initiativeEdgeForSeat';
import type { InitiativeEdge } from './initiativeEdgeForSeat';
import { initiativeForSeat } from './initiativeForSeat';
import { playerSideLabel } from './playerSideLabel';
import { createGameStateProjections } from './projections';
import type { GameStateProjections } from './projections';
import { unitMarkTemplate } from './unitMarkTemplate';
import type { UnitMarkTemplate } from './unitMarkTemplate';
import { unitFacingLabel } from './unitFacingLabel';
import { commandersClusterLabel } from './commandersClusterLabel';
import {
  boardCellAccessibleName,
  boardCoordinateLabel,
} from './boardCellAccessibleName';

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
  type InitiativeEdge,
  initiativeEdgeForSeat,
  initiativeForSeat,
  playerSideLabel,
  unitFacingLabel,
  commandersClusterLabel,
  boardCellAccessibleName,
  boardCoordinateLabel,
};
