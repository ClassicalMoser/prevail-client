import type { Army, GameModeName } from '@classicalmoser/prevail-rules/domain';
import { gameModeLabel } from '@application/authoring/gameModeLabel';
import { validateArmyForMode } from '@application/authoring/army/validateArmyDraft';

/**
 * Soft warnings under one lobby army select.
 * They do not block "Start vs bot". The server still rejects an illegal list.
 * Nothing selected is its own sentence, before any look at the army.
 * An empty list is named first: a blank list also fails the mode schema, and
 * that schema message is harder to read than "this list has no pieces".
 * Only the first mode message is shown. The army editor is where the rest live.
 */
function lobbyArmyWarnings(
  army: Army | undefined,
  mode: GameModeName,
): string[] {
  if (army === undefined) {
    return ['Select an army.'];
  }

  const messages: string[] = [];
  const hasNoPieces = army.units.length === 0 || army.commandCards.length === 0;
  if (hasNoPieces) {
    messages.push('Army looks empty (units and command cards required).');
  }

  const modeCheck = validateArmyForMode(army, mode);
  if (!modeCheck.success) {
    const modeLabel = gameModeLabel(mode);
    const detail = modeCheck.messages[0] ?? 'invalid';
    const warning = `May not satisfy ${modeLabel} composition: ${detail}`;
    messages.push(warning);
  }

  return messages;
}

export { lobbyArmyWarnings };
