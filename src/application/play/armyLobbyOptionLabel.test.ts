import { whiteTinyStarterArmy } from '@classicalmoser/prevail-rules/domain';
import type { Army } from '@classicalmoser/prevail-rules/domain';
import { describe, expect, it } from 'vite-plus/test';
import { armyLobbyOptionLabel } from './armyLobbyOptionLabel';

describe('army lobby option labels', () => {
  it('names the army from its lead unit type, not the id', () => {
    expect.hasAssertions();
    const label = armyLobbyOptionLabel(whiteTinyStarterArmy);
    // Starter army always has at least one unit type in the rules package.
    const lead = whiteTinyStarterArmy.units[0]!.unitType.name; // non-null: fixture guarantee

    expect(label).toContain(lead);
    expect(label).not.toContain(whiteTinyStarterArmy.id.slice(0, 8));
  }, 1000);

  it('names an empty army without an id prefix', () => {
    expect.hasAssertions();
    const empty: Army = {
      ...whiteTinyStarterArmy,
      id: 'secret-army-id-abcdef',
      units: [],
      commandCards: [],
    };
    const label = armyLobbyOptionLabel(empty);

    expect(label.startsWith('Empty army')).toBe(true);
    expect(label).not.toContain('secret');
  }, 1000);
});
