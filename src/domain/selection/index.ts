// TODO(composition): this index imports every module by path and ignores the sub-barrels (`core/index.ts`, `dispatch/index.ts`, `phases/*/index.ts`), so each name is listed twice and the two lists drift. Several core exports are used by nothing outside this layer (`concretePlayer`, `finalizeHighlights`, `placementForCoordinate`, `placementForCoordinateAndFacing`, `facingsForCoordinate`, `isHumanTurn`). Settle by re-exporting from the sub-barrels and exporting only what other layers call.
// TODO(composition): about 60 modules under `phases/` import their own layer through `@selection/...`; the domain README says within a layer import by relative path. Settle by turning those imports relative.
import { defaultFacingForSide } from './core/defaultFacingForSide';
import { emptySelection } from './core/emptySelection';
import { formatPlayerChoiceZodIssues } from './core/preflight/formatPlayerChoiceZodIssues';
import { preflightPlayerChoice } from './core/preflight/preflightPlayerChoice';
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
import { undoStagedSelection } from './dispatch/undoStagedSelection';
import { handCardsFromState } from './handCardsFromState';
import { buildDoneIssuingSubmit } from './phases/issueCommand/buildDoneIssuingSubmit';
import { buildIssueCommandSubmit } from './phases/issueCommand/buildIssueCommandSubmit';
import { canConfirmIssueCommand } from './phases/issueCommand/canConfirmIssueCommand';
import { issueCommandLabels } from './phases/issueCommand/issueCommandLabels';
import { selectIssueCommand } from './phases/issueCommand/selectIssueCommand';
import { buildPerformRangedAttackSubmit } from './phases/ranged/buildPerformRangedAttackSubmit';
import { canConfirmPerformRangedAttack } from './phases/ranged/canConfirmPerformRangedAttack';
import { commanderWithMovingUnit } from './phases/move/commanderWithMovingUnit';
import { toggleBringCommander } from './phases/move/toggleBringCommander';
import { toggleRoutDiscardCard } from './phases/rout/toggleRoutDiscardCard';
import { selectSetupUnit } from './phases/setup/selectSetupUnit';
import { buildAssignUnitSupportSubmit } from './phases/support/buildAssignUnitSupportSubmit';
import { canConfirmAssignUnitSupport } from './phases/support/canConfirmAssignUnitSupport';
import { selectAssignUnitSupportCard } from './phases/support/selectAssignUnitSupportCard';
import { commitRefuseEvent } from './phases/commit/commitRefuseEvent';
import { isCommitChoiceType } from './phases/commit/isCommitChoiceType';
import { isListChoiceType } from './phases/resolve/isListChoiceType';

export {
  defaultFacingForSide,
  emptySelection,
  formatPlayerChoiceZodIssues,
  preflightPlayerChoice,
  type CellClickResult,
  type CellHighlight,
  type ChoiceListItem,
  type PlayHighlights,
  type SeatSelection,
  choiceListItems,
  computeHighlights,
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
  canConfirmIssueCommand,
  issueCommandLabels,
  selectIssueCommand,
  buildPerformRangedAttackSubmit,
  commanderWithMovingUnit,
  toggleBringCommander,
  canConfirmPerformRangedAttack,
  toggleRoutDiscardCard,
  selectSetupUnit,
  buildAssignUnitSupportSubmit,
  canConfirmAssignUnitSupport,
  selectAssignUnitSupportCard,
  commitRefuseEvent,
  isCommitChoiceType,
  isListChoiceType,
};
export { emptyHighlightDraft } from './core/highlightDraft';
export { legalDestinationsForUnit } from './phases/move/legalDestinationsForUnit';
export { applySupportHighlights } from './phases/support/applySupportHighlights';
export { handleSupportCellClick } from './phases/support/handleSupportCellClick';
export { initialSupportSelection } from './phases/support/initialSelection';
export { supportKind } from './phases/support/supportKind';
