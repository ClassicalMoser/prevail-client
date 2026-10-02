import type { Army } from '@classicalmoser/prevail-rules/domain';

/** Option text for picking an owned army in the play lobby. */
function armyLobbyOptionLabel(army: Army): string {
  const lead = army.units[0]?.unitType.name ?? 'Empty army';
  const units = army.units.length;
  const cards = army.commandCards.length;
  const unitWord = units === 1 ? 'unit type' : 'unit types';
  const cardWord = cards === 1 ? 'command card' : 'command cards';
  const label = `${lead} (${units} ${unitWord}, ${cards} ${cardWord})`;
  return label;
}

export { armyLobbyOptionLabel };
