import { whiteMiniStarterArmy } from '@classicalmoser/prevail-rules/sampleValues';
import type { Army } from '@classicalmoser/prevail-rules/domain';
import { armyLobbyOptionLabel } from './armyLobbyOptionLabel';

describe('army lobby option labels', () => {
  it('names the army from its name, not the id', () => {
    expect.hasAssertions();
    const label = armyLobbyOptionLabel(whiteMiniStarterArmy);

    expect(label.startsWith(`${whiteMiniStarterArmy.name} (`)).toBe(true);
    expect(label).not.toContain(whiteMiniStarterArmy.id.slice(0, 8));
  }, 1000);

  it('uses Untitled army when the name is blank', () => {
    expect.hasAssertions();
    const empty: Army = {
      ...whiteMiniStarterArmy,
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
