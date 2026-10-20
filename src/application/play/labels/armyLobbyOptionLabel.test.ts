import { whiteTinyStarterArmy } from '@classicalmoser/prevail-rules/domain';
import type { Army } from '@classicalmoser/prevail-rules/domain';
import { armyLobbyOptionLabel } from './armyLobbyOptionLabel';

describe('army lobby option labels', () => {
  it('names the army from its name, not the id', () => {
    expect.hasAssertions();
    const label = armyLobbyOptionLabel(whiteTinyStarterArmy);

    expect(label.startsWith(`${whiteTinyStarterArmy.name} (`)).toBe(true);
    expect(label).not.toContain(whiteTinyStarterArmy.id.slice(0, 8));
  }, 1000);

  it('uses Untitled army when the name is blank', () => {
    expect.hasAssertions();
    const empty: Army = {
      ...whiteTinyStarterArmy,
      name: '   ',
      id: 'secret-army-id-abcdef',
      units: [],
      commandCards: [],
    };
    const label = armyLobbyOptionLabel(empty);

    expect(label.startsWith('Untitled army')).toBe(true);
    expect(label).not.toContain('secret');
  }, 1000);
});
