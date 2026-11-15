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

/**
 * The armies that meet a mode's composition, in their order: those a game in
 * that mode can be started with.
 */
function armiesForMode(armies: readonly Army[], mode: GameModeName): Army[] {
  const valid = armies.filter(
    (army) => validateArmyForMode(army, mode).success,
  );
  return valid;
}

/**
 * The armies that meet none of the modes an army is played in: those an
 * update to the rules, or an edit, has left with no game to start.
 */
function armiesInNoMode(
  armies: readonly Army[],
  modes: readonly GameModeName[],
): Army[] {
  const unplayable = armies.filter(
    (army) => !modes.some((mode) => validateArmyForMode(army, mode).success),
  );
  return unplayable;
}

export {
  armiesForMode,
  armiesInNoMode,
  type ArmyDraftValidationResult,
  validateArmyShape,
  validateArmyForMode,
};
