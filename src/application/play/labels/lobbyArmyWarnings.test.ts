import { whiteTinyStarterArmy } from '@classicalmoser/prevail-rules/domain';
import type { Army } from '@classicalmoser/prevail-rules/domain';
import { lobbyArmyWarnings } from './lobbyArmyWarnings';

/**
 * The lobby prints these under each army select. They never disable Start.
 * The server is still the authority on whether the list may play.
 */
describe('lobby army warnings', () => {
  it('asks for a selection when no army is chosen', () => {
    expect.hasAssertions();
    const warnings = lobbyArmyWarnings(undefined, 'mini');

    expect(warnings).toStrictEqual(['Select an army.']);
  }, 1000);

  it('names an empty list before the mode failure', () => {
    expect.hasAssertions();
    const empty: Army = {
      ...whiteTinyStarterArmy,
      units: [],
      commandCards: [],
    };
    const warnings = lobbyArmyWarnings(empty, 'mini');

    expect(warnings[0]).toBe(
      'Army looks empty (units and command cards required).',
    );
    expect(warnings[1]?.startsWith('May not satisfy Mini composition:')).toBe(
      true,
    );
  }, 1000);

  it('reports the first mode message for a populated list, and does not call it empty', () => {
    expect.hasAssertions();
    const warnings = lobbyArmyWarnings(whiteTinyStarterArmy, 'mini');

    expect(warnings).toStrictEqual([
      'May not satisfy Mini composition: Invalid UUID',
    ]);
  }, 1000);
});
