import {
  armySchemaForMode,
  legalArmySchema,
} from '@classicalmoser/prevail-rules/domain';
import type { Army, GameModeName } from '@classicalmoser/prevail-rules/domain';
import { draftValidationMessages } from '@authoring/draftValidationMessages';

// TODO(composition): the same shape as `CardDraftValidationResult<Army>` in
// `validateCardDraft`, and the three validators below repeat
// `validateCardDraft`'s parse-then-messages steps. Compared: `validateCardDraft`
// takes the schema as a parameter and would serve all three. One would settle it.
/**
 * The verdict on an army: the army as the schema parsed it, or the messages to
 * show. Written here, read by `useArmyEditor`, which renders `messages`.
 */
type ArmyDraftValidationResult =
  | { success: true; data: Army }
  | { success: false; messages: string[] };

/** Shape plus the rules every army keeps, before a mode is chosen — use on load / reset. */
// Does not throw (DESIGN, Validation). Caller: `useArmyEditor`, when it loads
// or edits a draft.
function validateArmyShape(army: Army): ArmyDraftValidationResult {
  // The rules every army keeps (§3.1.4, §3.1.5), whatever the mode.
  const result = legalArmySchema.safeParse(army);
  if (result.success) {
    return { success: true, data: result.data };
  }

  // The refusal goes back as lines the author can read.
  const messages = draftValidationMessages(result.error.issues);
  return { success: false, messages };
}

/** Mode composition validation — use while editing with a prespecified mode. */
function validateArmyForMode(
  army: Army,
  mode: GameModeName,
): ArmyDraftValidationResult {
  // The mode's limits on top of the shape (§3.1.3). Does not throw.
  const result = armySchemaForMode(mode).safeParse(army);
  if (result.success) {
    return { success: true, data: result.data };
  }

  // The refusal goes back as lines the author can read.
  const messages = draftValidationMessages(result.error.issues);
  return { success: false, messages };
}

/**
 * The armies that meet a mode's composition, in their order: those a game in
 * that mode can be started with.
 */
// Callers: the armies page (a mode filter) and the play lobby (which armies may
// be brought to a table in the chosen mode).
function armiesForMode(armies: readonly Army[], mode: GameModeName): Army[] {
  // The rules' own mode schema decides, so the lobby never offers an army the
  // server would refuse.
  const valid = armies.filter(
    (army) => validateArmyForMode(army, mode).success,
  );

  // The caller gets the armies a game in that mode can start with.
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
  // An army that passes no mode cannot start any game, which can follow a
  // rules update or an edit.
  const unplayable = armies.filter(
    (army) => !modes.some((mode) => validateArmyForMode(army, mode).success),
  );

  // The caller gets the armies to flag as unplayable on the armies page.
  return unplayable;
}

export {
  armiesForMode,
  armiesInNoMode,
  type ArmyDraftValidationResult,
  validateArmyShape,
  validateArmyForMode,
};
