import { cloneDraft } from './cloneDraft';
import { validateCommandCardDraft } from './validateCommandCardDraft';
import { useCommandCardEditor } from './useCommandCardEditor';
import { useUnitCardEditor } from './useUnitCardEditor';
import { unitArtworkUrlFromInput } from './cardDraftDefaults';
import { gameModeLabel } from './gameModeLabel';
import {
  isGameModeName,
  useArmyEditor,
  validateArmyForMode,
  validateArmyShape,
} from './army';
import type {
  ArmyBudgetProjection,
  ArmyDraft,
  ArmyDraftValidationResult,
  UseArmyEditorResult,
} from './army';

export {
  cloneDraft,
  validateCommandCardDraft,
  useCommandCardEditor,
  useUnitCardEditor,
  unitArtworkUrlFromInput,
  gameModeLabel,
  type ArmyBudgetProjection,
  type ArmyDraft,
  type ArmyDraftValidationResult,
  type UseArmyEditorResult,
  isGameModeName,
  useArmyEditor,
  validateArmyForMode,
  validateArmyShape,
};
