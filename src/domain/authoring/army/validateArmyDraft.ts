import {
  armySchemaForMode,
  legalArmySchema,
} from '@classicalmoser/prevail-rules/domain';
import type { Army, GameModeName } from '@classicalmoser/prevail-rules/domain';
import { draftValidationMessages } from '@authoring/draftValidationMessages';

type ArmyDraftValidationResult =
  | { success: true; data: Army }
  | { success: false; messages: string[] };

/** Shape plus the rules every army keeps, before a mode is chosen — use on load / reset. */
function validateArmyShape(army: Army): ArmyDraftValidationResult {
  const result = legalArmySchema.safeParse(army);
  if (result.success) {
    return { success: true, data: result.data };
  }
  const messages = draftValidationMessages(result.error.issues);
  return { success: false, messages };
}

/** Mode composition validation — use while editing with a prespecified mode. */
function validateArmyForMode(
  army: Army,
  mode: GameModeName,
): ArmyDraftValidationResult {
  const result = armySchemaForMode(mode).safeParse(army);
  if (result.success) {
    return { success: true, data: result.data };
  }
  const messages = draftValidationMessages(result.error.issues);
  return { success: false, messages };
}

export {
  type ArmyDraftValidationResult,
  validateArmyShape,
  validateArmyForMode,
};
