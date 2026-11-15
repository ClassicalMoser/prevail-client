import type { Army } from '@classicalmoser/prevail-rules/domain';

/** Player-facing army name. A blank stored name stays untitled. */
// Callers: the armies page row and the army name control; `armyRowActionNames`
// and `armyLobbyOptionLabel` build on it so one army has one name everywhere.
function armyDisplayName(army: Army): string {
  // Stray spaces are not part of the name the player chose.
  const trimmed = army.name.trim();
  if (trimmed.length > 0) {
    // The caller gets the name the author gave the army.
    return trimmed;
  }

  // An army never shows a blank row; the player sees that it has no name yet.
  return 'Untitled army';
}

/** Option text for picking an owned army in the play lobby. */
// Called by the lobby's army field, one option per owned army.
function armyLobbyOptionLabel(army: Army): string {
  // The name leads; the counts let the player tell two similar armies apart
  // before they bring one to a table (§3.1).
  const name = armyDisplayName(army);
  const units = army.units.length;
  const cards = army.commandCards.length;

  // One of either reads singular, so the option never says "1 cards".
  const unitWord = units === 1 ? 'unit type' : 'unit types';
  const cardWord = cards === 1 ? 'command card' : 'command cards';
  const label = `${name} (${units} ${unitWord}, ${cards} ${cardWord})`;

  // The caller gets the option text for the lobby's army picker.
  return label;
}

export { armyDisplayName, armyLobbyOptionLabel };
