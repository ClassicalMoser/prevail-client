import { tempCommandCards } from '@classicalmoser/prevail-rules/sampleValues';
import type { CommandCard } from '@classicalmoser/prevail-rules/domain';
import {
  browseCommandCards,
  commandCardBrowseActiveLabels,
  commandCardBrowseFiltersCleared,
  commandCardTraitChoices,
  commandCardTraitChoicesForUnits,
  commandCardUnitChoicesForUnits,
  commandCardUnitTypeFromInput,
  commandCardsInInitiativeOrder,
  openCommandCardBrowse,
} from './browseCommandCards';
import type { CommandCardBrowseQuery } from './browseCommandCards';

const openQuery: CommandCardBrowseQuery = {
  sort: 'initiative-desc',
  initiative: 'any',
  commit: 'any',
  support: 'any',
  trait: 'any',
  unitTypeId: 'any',
  command: 'any',
};

// A sample card with a chosen name and any field a test varies; the rest comes
// from one real sample so the filters see a complete card.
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

describe('browseCommandCards function', () => {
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
        unitSupport: { supportType: 'trait', trait: 'missile', count: 1 },
      }),
    ];
    const browsed = browseCommandCards(cards, {
      ...openQuery,
      support: 'trait',
    });

    expect(browsed.map((card) => card.name)).toStrictEqual(['Bow']);
  }, 1000);

  it('keeps only the named trait when one is chosen', () => {
    expect.hasAssertions();
    const cards = [
      cardNamed('Bow', {
        unitSupport: { supportType: 'trait', trait: 'missile', count: 1 },
      }),
      cardNamed('Cavalry', {
        unitSupport: { supportType: 'trait', trait: 'cavalry', count: 1 },
      }),
    ];
    const browsed = browseCommandCards(cards, {
      ...openQuery,
      support: 'trait',
      trait: 'missile',
    });

    expect(browsed.map((card) => card.name)).toStrictEqual(['Bow']);
  }, 1000);

  it('ignores a trait choice unless support is trait', () => {
    expect.hasAssertions();
    const cards = [
      cardNamed('Open', { unitSupport: { supportType: 'generic', count: 1 } }),
      cardNamed('Bow', {
        unitSupport: { supportType: 'trait', trait: 'missile', count: 1 },
      }),
    ];
    const browsed = browseCommandCards(cards, {
      ...openQuery,
      trait: 'missile',
    });

    expect(browsed.map((card) => card.name)).toStrictEqual(['Bow', 'Open']);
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

  it('lists army command cards by initiative without reordering the army', () => {
    expect.hasAssertions();
    const cards = [
      cardNamed('Late', { initiative: 1 }),
      cardNamed('Early', { initiative: 4 }),
      cardNamed('Middle', { initiative: 2 }),
    ];
    const ordered = commandCardsInInitiativeOrder(cards);

    expect(ordered.map((card) => card.name)).toStrictEqual([
      'Early',
      'Middle',
      'Late',
    ]);
    expect(cards.map((card) => card.name)).toStrictEqual([
      'Late',
      'Early',
      'Middle',
    ]);
  }, 1000);
});

describe('commandCardBrowseActiveLabels function', () => {
  it('shows the sort and hides filters that are still open', () => {
    expect.hasAssertions();
    const labels = commandCardBrowseActiveLabels(openCommandCardBrowse);

    expect(labels).toStrictEqual([]);
  }, 1000);

  it('names a chosen trait and skips the trait-support label', () => {
    expect.hasAssertions();
    const labels = commandCardBrowseActiveLabels({
      ...openCommandCardBrowse,
      support: 'trait',
      trait: 'shock',
    });

    expect(labels).toStrictEqual(['Shock']);
  }, 1000);

  it('names trait support when no single trait is chosen', () => {
    expect.hasAssertions();
    const labels = commandCardBrowseActiveLabels({
      ...openCommandCardBrowse,
      support: 'trait',
    });

    expect(labels).toStrictEqual(['Trait']);
  }, 1000);

  it('ignores a stored trait unless support is trait', () => {
    expect.hasAssertions();
    const labels = commandCardBrowseActiveLabels({
      ...openCommandCardBrowse,
      trait: 'shock',
    });

    expect(labels).toStrictEqual([]);
  }, 1000);

  it('names initiative, commit, and command when they narrow the list', () => {
    expect.hasAssertions();
    const labels = commandCardBrowseActiveLabels({
      ...openCommandCardBrowse,
      initiative: '2',
      commit: 'attack',
      command: 'movement',
    });

    expect(labels).toStrictEqual(['Initiative 2', 'Commit Attack', 'Move']);
  }, 1000);

  it('names the army unit a unit-type filter selected', () => {
    expect.hasAssertions();
    const labels = commandCardBrowseActiveLabels(
      {
        ...openCommandCardBrowse,
        support: 'unitType',
        unitTypeId: 'velites',
      },
      [
        { value: 'any', label: 'Any unit' },
        { value: 'velites', label: 'Velites' },
      ],
    );

    expect(labels).toStrictEqual(['Velites']);
  }, 1000);
});

describe('commandCardTraitChoicesForUnits and commandCardUnitChoicesForUnits functions', () => {
  const velites = {
    id: 'velites',
    name: 'Velites',
    traits: ['skirmisher', 'missile'] as const,
  };
  const equites = {
    id: 'equites',
    name: 'Equites',
    traits: ['cavalry'] as const,
  };

  it('lists only traits the army units wear, in domain order', () => {
    expect.hasAssertions();
    const choices = commandCardTraitChoicesForUnits([equites, velites]);

    expect(choices.map((choice) => choice.value)).toStrictEqual([
      'any',
      'missile',
      'cavalry',
      'skirmisher',
    ]);
  }, 1000);

  it('lists every trait when the army has no units yet', () => {
    expect.hasAssertions();
    const choices = commandCardTraitChoicesForUnits([]);

    expect(choices.map((choice) => choice.value)).toStrictEqual(
      commandCardTraitChoices.map((choice) => choice.value),
    );
  }, 1000);

  it('lists each army unit once, by name', () => {
    expect.hasAssertions();
    const choices = commandCardUnitChoicesForUnits([velites, equites, velites]);

    expect(choices.map((choice) => choice.label)).toStrictEqual([
      'Any unit',
      'Equites',
      'Velites',
    ]);
  }, 1000);

  it('lists the catalog when the army has no units yet', () => {
    expect.hasAssertions();
    const choices = commandCardUnitChoicesForUnits([], [velites, equites]);

    expect(choices.map((choice) => choice.label)).toStrictEqual([
      'Any unit',
      'Equites',
      'Velites',
    ]);
  }, 1000);

  it('keeps the army list once a unit is added', () => {
    expect.hasAssertions();
    const choices = commandCardUnitChoicesForUnits(
      [velites],
      [velites, equites],
    );

    expect(choices.map((choice) => choice.label)).toStrictEqual([
      'Any unit',
      'Velites',
    ]);
  }, 1000);

  it('accepts a unit id that is in the army', () => {
    expect.hasAssertions();
    const id = commandCardUnitTypeFromInput('equites', [velites, equites]);

    expect(id).toBe('equites');
  }, 1000);

  it('refuses a unit id the army does not have', () => {
    expect.hasAssertions();
    const id = commandCardUnitTypeFromInput('hastati', [velites]);

    expect(id).toBeUndefined();
  }, 1000);

  it('keeps command cards for the chosen army unit', () => {
    expect.hasAssertions();
    const cards = [
      cardNamed('Velites order', {
        unitSupport: {
          supportType: 'unitType',
          unitTypeId: 'velites',
          count: 1,
        },
      }),
      cardNamed('Equites order', {
        unitSupport: {
          supportType: 'unitType',
          unitTypeId: 'equites',
          count: 1,
        },
      }),
      cardNamed('Bow order', {
        unitSupport: { supportType: 'trait', trait: 'missile', count: 1 },
      }),
    ];
    const browsed = browseCommandCards(cards, {
      ...openQuery,
      support: 'unitType',
      unitTypeId: 'velites',
    });

    expect(browsed.map((card) => card.name)).toStrictEqual(['Velites order']);
  }, 1000);

  it('ignores a stored unit unless support is a specific unit', () => {
    expect.hasAssertions();
    const cards = [
      cardNamed('Open', { unitSupport: { supportType: 'generic', count: 1 } }),
      cardNamed('Velites order', {
        unitSupport: {
          supportType: 'unitType',
          unitTypeId: 'velites',
          count: 1,
        },
      }),
    ];
    const browsed = browseCommandCards(cards, {
      ...openQuery,
      unitTypeId: 'velites',
    });

    expect(browsed.map((card) => card.name)).toStrictEqual([
      'Open',
      'Velites order',
    ]);
  }, 1000);
});

describe('commandCardBrowseFiltersCleared function', () => {
  it('clears every filter and keeps the sort', () => {
    expect.hasAssertions();
    const cleared = commandCardBrowseFiltersCleared({
      ...openCommandCardBrowse,
      sort: 'cost-desc',
      initiative: '2',
      support: 'trait',
      trait: 'shock',
    });

    expect(cleared).toStrictEqual({
      ...openCommandCardBrowse,
      sort: 'cost-desc',
    });
  }, 1000);

  it('sorts by cost, high to low, ties by name', () => {
    expect.hasAssertions();
    const cards = [
      { ...tempCommandCards[0], name: 'Beta', cost: 5 },
      { ...tempCommandCards[0], name: 'Alpha', cost: 5 },
      { ...tempCommandCards[0], name: 'Gamma', cost: 9 },
    ];
    const sorted = browseCommandCards(cards, {
      ...openCommandCardBrowse,
      sort: 'cost-desc',
    });

    expect(sorted.map((card) => card.name)).toStrictEqual([
      'Gamma',
      'Alpha',
      'Beta',
    ]);
  }, 1000);
});
