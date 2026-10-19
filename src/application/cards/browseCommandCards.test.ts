import { tempCommandCards } from '@classicalmoser/prevail-rules/domain';
import type { CommandCard } from '@classicalmoser/prevail-rules/domain';
import { browseCommandCards } from './browseCommandCards';
import type { CommandCardBrowseQuery } from './browseCommandCards';

const openQuery: CommandCardBrowseQuery = {
  sort: 'initiative-desc',
  initiative: 'any',
  commit: 'any',
  support: 'any',
  command: 'any',
};

function cardNamed(
  name: string,
  patch: Partial<CommandCard> = {},
): CommandCard {
  const base = tempCommandCards[0];
  const card: CommandCard = {
    ...base,
    ...patch,
    name,
    command: patch.command ?? base.command,
    unitSupport: patch.unitSupport ?? base.unitSupport,
    modifiers: patch.modifiers ?? base.modifiers,
  };
  return card;
}

describe('browse command cards', () => {
  it('sorts initiative high to low and breaks ties by name', () => {
    expect.hasAssertions();
    const cards = [
      cardNamed('Bravo', { initiative: 1 }),
      cardNamed('Alpha', { initiative: 3 }),
      cardNamed('Charlie', { initiative: 3 }),
    ];
    const browsed = browseCommandCards(cards, openQuery);

    expect(browsed.map((card) => card.name)).toStrictEqual([
      'Alpha',
      'Charlie',
      'Bravo',
    ]);
  }, 1000);

  it('keeps cards that commit for the chosen stat', () => {
    expect.hasAssertions();
    const cards = [
      cardNamed('Attacker', { modifiers: ['attack'] }),
      cardNamed('Defender', { modifiers: ['defense'] }),
    ];
    const browsed = browseCommandCards(cards, {
      ...openQuery,
      commit: 'attack',
    });

    expect(browsed.map((card) => card.name)).toStrictEqual(['Attacker']);
  }, 1000);

  it('keeps cards with the chosen support', () => {
    expect.hasAssertions();
    const cards = [
      cardNamed('Open', { unitSupport: { supportType: 'generic', count: 1 } }),
      cardNamed('Bow', {
        unitSupport: { supportType: 'trait', trait: 'bow', count: 1 },
      }),
    ];
    const browsed = browseCommandCards(cards, {
      ...openQuery,
      support: 'trait',
    });

    expect(browsed.map((card) => card.name)).toStrictEqual(['Bow']);
  }, 1000);

  it('splits move cards from shoot cards', () => {
    expect.hasAssertions();
    const base = tempCommandCards[0];
    const cards = [
      cardNamed('March', {
        command: { ...base.command, type: 'movement' },
      }),
      cardNamed('Volley', {
        command: { ...base.command, type: 'rangedAttack' },
      }),
    ];
    const browsed = browseCommandCards(cards, {
      ...openQuery,
      command: 'rangedAttack',
    });

    expect(browsed.map((card) => card.name)).toStrictEqual(['Volley']);
  }, 1000);
});
