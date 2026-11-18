/** What other layers read from this one. */
export {
  boardCellAccessibleName,
  boardCoordinateLabel,
} from './boardCellAccessibleName';
export {
  boardSpaceUnits,
  boardUnitView,
  unitInstanceLabel,
} from './boardUnitView';
export type { BoardUnitView } from './boardUnitView';
export { commandersClusterLabel } from './commandersClusterLabel';
export {
  gameOutcomeDetail,
  gameOutcomeFromState,
  gameOutcomeHeadline,
} from './gameOutcome';
export type { GameOutcome } from './gameOutcome';
export { initiativeLabel } from './initiativeLabel';
export { phaseLabel } from './phaseLabel';
export { playerSideLabel } from './playerSideLabel';
export { unitFacingLabel } from './unitFacingLabel';
export { unitKey } from './unitKey';
export { unitMarkTemplate } from './unitMarkTemplate';
export type { UnitMarkTemplate } from './unitMarkTemplate';
// Every facing a unit can take (§2.3.1), as the rules list them; the facing
// pad offers it when none is ruled out.
export { unitFacings } from '@classicalmoser/prevail-rules/domain';
