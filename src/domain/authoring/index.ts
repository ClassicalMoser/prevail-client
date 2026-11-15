/** What other layers read from this one. */
export {
  armyCardAction,
  commandCardAction,
  commandCardForCard,
  unitCardAction,
  unitTypeForCard,
} from './army/armyCardAction';
export type {
  ArmyCardAction,
  ArmyCardActionQuery,
  ArmyCardCatalogs,
  CommandCardAction,
  UnitCardAction,
} from './army/armyCardAction';
export {
  armyWithCommandCard,
  armyWithName,
  armyWithUnitCount,
  armyWithoutCommandCard,
  armyWithoutUnit,
} from './army/armyDraftEdits';
export {
  canAddCommandCard,
  canAddUnitType,
  compositionRules,
  maxCommandCardsForMode,
  maxCopiesForUnit,
} from './army/armyEditLimits';
export { armyLensModes, isArmyLensMode } from './army/armyLensModes';
export type { ArmyLensMode } from './army/armyLensModes';
export {
  armyUnitBrowseActiveLabels,
  armyUnitBrowseFiltersCleared,
  armyUnitRosterChoices,
  armyUnitRosterFromInput,
  armyUnitSortChoices,
  armyUnitSortFromInput,
  browseArmyUnits,
  openArmyUnitBrowse,
} from './army/browseArmyUnits';
export type { ArmyUnitBrowseQuery } from './army/browseArmyUnits';
export { armyCompositionNotes } from './army/armyCompositionNotes';
export { armyDraftLoadStep } from './army/armyDraftLoadStep';
export type {
  ArmyDraftLoadInputs,
  ArmyDraftLoadStep,
} from './army/armyDraftLoadStep';
export type { ArmyCompositionNote } from './army/armyCompositionNotes';
export {
  armyBudgetIsMet,
  isGameModeName,
  projectArmyBudget,
} from './army/projectArmyBudget';
export type { ArmyBudgetProjection } from './army/projectArmyBudget';
export {
  validateArmyForMode,
  armiesForMode,
  armiesInNoMode,
  validateArmyShape,
} from './army/validateArmyDraft';
export type { ArmyDraftValidationResult } from './army/validateArmyDraft';
export {
  defaultCommandCardDraft,
  defaultUnitCardDraft,
  unitArtworkUrlFromInput,
} from './cardDraftDefaults';
export {
  modifierName,
  removeChoiceName,
  signedModifierValue,
  unitTypeChoices,
} from './authoringNames';
export { draftValidationMessages } from './draftValidationMessages';
export { maxCardModifiers } from './modifierLimit';
export { gameModeLabel } from './gameModeLabel';
export { recoverCommandCardDraft } from './recoverCommandCardDraft';
export type { RecoveredCommandCardDraft } from './recoverCommandCardDraft';
export { recoverUnitCardDraft } from './recoverUnitCardDraft';
export type { RecoveredUnitCardDraft } from './recoverUnitCardDraft';
export {
  isRestrictionType,
  restrictionsWithFilter,
  restrictionsWithInspirationRange,
  restrictionsWithTrait,
  restrictionsWithUnitTypes,
} from './restrictionDraft';
export { validateCardDraft } from './validateCardDraft';
export type { DraftSchema } from './validateCardDraft';
export {
  commandSizeChoices,
  restrictionFilterChoices,
  supportTypeChoices,
  commandTypeChoices,
  statModifierChoices,
  traitChoices,
  unitStatChoices,
} from './authoringChoices';
export type { AuthoringChoice } from './authoringChoices';
