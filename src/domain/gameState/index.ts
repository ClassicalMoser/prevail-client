/** What other layers read from this one. */
export {
  boardCellAccessibleName,
  boardCoordinateLabel,
} from './boardCellAccessibleName';
export {
  boardSpaceToCellView,
  boardUnitView,
  projectBoardCells,
  unitInstanceLabel,
} from './boardCellView';
export type { BoardCellView, BoardUnitView } from './boardCellView';
export { commandersClusterLabel } from './commandersClusterLabel';
export {
  gameOutcomeDetail,
  gameOutcomeFromState,
  gameOutcomeHeadline,
} from './gameOutcome';
export type { GameOutcome } from './gameOutcome';
export { initiativeLabel } from './initiativeLabel';
export { phaseLabel, phaseSummaryFromState } from './phaseSummary';
export type { PhaseSummary } from './phaseSummary';
export { playerSideLabel } from './playerSideLabel';
export { unitFacingLabel } from './unitFacingLabel';
export { unitKey } from './unitKey';
export { unitMarkTemplate } from './unitMarkTemplate';
export type { UnitMarkTemplate } from './unitMarkTemplate';
export { everyUnitFacing } from './everyUnitFacing';
