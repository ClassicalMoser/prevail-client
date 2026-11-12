import type { Army } from '@classicalmoser/prevail-rules/domain';

/** Player-facing army name. A blank stored name stays untitled. */
function armyDisplayName(army: Army): string {
  const trimmed = army.name.trim();
  if (trimmed.length > 0) {
    return trimmed;
  }
  return 'Untitled army';
}

/** Option text for picking an owned army in the play lobby. */
function armyLobbyOptionLabel(army: Army): string {
  const name = armyDisplayName(army);
  const units = army.units.length;
  const cards = army.commandCards.length;
  const unitWord = units === 1 ? 'unit type' : 'unit types';
  const cardWord = cards === 1 ? 'command card' : 'command cards';
  const label = `${name} (${units} ${unitWord}, ${cards} ${cardWord})`;
  return label;
}

export { armyDisplayName, armyLobbyOptionLabel };
