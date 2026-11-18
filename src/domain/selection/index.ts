// TODO(composition): this index imports every module by path and ignores the sub-barrels (`core/index.ts`, `dispatch/index.ts`, `phases/*/index.ts`), so each name is listed twice and the two lists drift. Several core exports are used by nothing outside this layer (`finalizeHighlights`, `placementForCoordinate`, `placementForCoordinateAndFacing`, `facingsForCoordinate`). Settle by re-exporting from the sub-barrels and exporting only what other layers call.
import { defaultFacingForSide } from './core/defaultFacingForSide';
import { emptySelection } from './core/emptySelection';
import type { CellClickResult } from './core/types/cellClickResult';
import type {
  CellHighlight,
  PlayHighlights,
} from './core/types/playHighlights';
import type { ChoiceListItem } from './core/types/choiceListItem';
import type { SeatSelection } from './core/types/seatSelection';
import { choiceListItems } from './dispatch/choiceListItems';
import { computeHighlights } from './dispatch/computeHighlights';
import { handleCellClick } from './dispatch/handleCellClick';
import { handleFacingClick } from './dispatch/handleFacingClick';
import { hasStagedUndo } from './dispatch/hasStagedUndo';
import { legalOptionsForSeat } from './dispatch/legalOptionsForSeat';
import { resetStagedSelection } from './dispatch/resetStagedSelection';
import { selectionForOptions } from './dispatch/selectionForOptions';
import { realignSelection } from './dispatch/realignSelection';
import { clickableUnitCoordinates } from './dispatch/clickableUnitCoordinates';
import { undoStagedSelection } from './dispatch/undoStagedSelection';
import { handCardsFromState } from './handCardsFromState';
import { buildDoneIssuingSubmit } from './phases/issueCommand/buildDoneIssuingSubmit';
import { buildIssueCommandSubmit } from './phases/issueCommand/buildIssueCommandSubmit';
import { issueCommandLabels } from './phases/issueCommand/issueCommandLabels';
import { selectIssueCommand } from './phases/issueCommand/selectIssueCommand';
import { buildPerformRangedAttackSubmit } from './phases/ranged/buildPerformRangedAttackSubmit';
import { commanderWithMovingUnit } from './phases/move/commanderWithMovingUnit';
import { toggleBringCommander } from './phases/move/toggleBringCommander';
import { toggleRoutDiscardCard } from './phases/rout/toggleRoutDiscardCard';
import { selectSetupUnit } from './phases/setup/selectSetupUnit';
import { buildAssignUnitSupportSubmit } from './phases/support/buildAssignUnitSupportSubmit';
import { selectAssignUnitSupportCard } from './phases/support/selectAssignUnitSupportCard';
import { commitRefuseEvent } from './phases/commit/commitRefuseEvent';
import { isListChoiceType } from './phases/resolve/isListChoiceType';

export {
  defaultFacingForSide,
  emptySelection,
  type CellClickResult,
  type CellHighlight,
  type ChoiceListItem,
  type PlayHighlights,
  type SeatSelection,
  choiceListItems,
  clickableUnitCoordinates,
  computeHighlights,
  realignSelection,
  handleCellClick,
  handleFacingClick,
  hasStagedUndo,
  legalOptionsForSeat,
  resetStagedSelection,
  selectionForOptions,
  undoStagedSelection,
  handCardsFromState,
  buildDoneIssuingSubmit,
  buildIssueCommandSubmit,
  issueCommandLabels,
  selectIssueCommand,
  buildPerformRangedAttackSubmit,
  commanderWithMovingUnit,
  toggleBringCommander,
  toggleRoutDiscardCard,
  selectSetupUnit,
  buildAssignUnitSupportSubmit,
  selectAssignUnitSupportCard,
  commitRefuseEvent,
  isListChoiceType,
};
export { emptyHighlightDraft } from './core/highlightDraft';
export { rulesAccept } from './core/rulesAccept';
export { legalDestinationsForUnit } from './phases/move/legalDestinationsForUnit';
export { applySupportHighlights } from './phases/support/applySupportHighlights';
export { filledSupportPlaces } from './phases/support/filledSupportPlaces';
export { handleSupportCellClick } from './phases/support/handleSupportCellClick';
export { initialSupportSelection } from './phases/support/initialSelection';
export { unsupportedUnitCount } from './phases/support/unitsWithoutSupport';
