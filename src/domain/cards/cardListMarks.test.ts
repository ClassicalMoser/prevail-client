import {
  tempCommandCards,
  tempUnits,
} from '@classicalmoser/prevail-rules/sampleValues';
import type { CommandCard } from '@classicalmoser/prevail-rules/domain';
import {
  cardListGroups,
  cardListHeading,
  commandCardListMarks,
  unitCardListMarks,
} from './cardListMarks';

function shownMark(mark: { text: string; label: string }): string {
  if (mark.text === '') {
    return mark.label;
  }
  return mark.text;
}

describe('card list marks', () => {
  it('names initiative, commit stats, command, support, and cost', () => {
    expect.hasAssertions();
    const card: CommandCard = {
      ...tempCommandCards[0],
      initiative: 3,
      cost: 7,
      modifiers: ['attack', 'speed'],
      command: {
        ...tempCommandCards[0].command,
        type: 'rangedAttack',
        size: 'lines',
        number: 2,
        modifiers: [],
        restrictions: {
          restrictionType: 'none',
          inspirationRangeRestriction: -1,
        },
      },
      roundEffect: {
        modifiers: [],
        restrictions: {
          restrictionType: 'none',
          inspirationRangeRestriction: -1,
        },
      },
      unitSupport: { supportType: 'trait', trait: 'cavalry', count: 2 },
    };
    const marks = commandCardListMarks(card, new Map());

    expect(marks.map((mark) => shownMark(mark))).toStrictEqual([
      '3',
      'Attack',
      'Speed',
      'Shoot 2 lines',
      'Cavalry ×2',
      '7',
    ]);
    expect(marks[1]?.icon).toBe('attack');
    expect(marks[2]?.icon).toBe('speed');
    expect(marks.at(-1)?.role).toBe('cost');
  }, 1000);

  it('uses a unit name for unit-type support', () => {
    expect.hasAssertions();
    const card: CommandCard = {
      ...tempCommandCards[0],
      unitSupport: {
        supportType: 'unitType',
        unitTypeId: 'unit-1',
        count: 1,
      },
    };
    const marks = commandCardListMarks(card, new Map([['unit-1', 'Velites']]));
    const support = marks.find((mark) => mark.text.startsWith('Velites'));

    expect(support?.text).toBe('Velites ×1');
  }, 1000);

  it('says what a command and a round effect change, and for whom', () => {
    expect.hasAssertions();
    const card: CommandCard = {
      ...tempCommandCards[0],
      command: {
        ...tempCommandCards[0].command,
        type: 'movement',
        size: 'units',
        number: 3,
        modifiers: [{ type: 'attack', value: 1 }],
        restrictions: {
          restrictionType: 'trait',
          inspirationRangeRestriction: 2,
          traitRestrictions: ['melee', 'shock'],
        },
      },
      roundEffect: {
        modifiers: [{ type: 'defense', value: 1 }],
        restrictions: {
          restrictionType: 'unitType',
          inspirationRangeRestriction: -1,
          unitRestrictions: ['unit-1'],
        },
      },
      unitSupport: { supportType: 'generic', count: 1 },
    };
    const details = commandCardListMarks(card, new Map([['unit-1', 'Velites']]))
      .filter((mark) => mark.role === 'detail')
      .map((mark) => mark.text);

    expect(details).toStrictEqual([
      'Move 3 units',
      'Attack +1 · Melee or Shock within 2',
      'Any unit',
      'Defense +1 · Velites',
    ]);
  }, 1000);

  it("lists a unit row's traits in words", () => {
    expect.hasAssertions();
    const marks = unitCardListMarks({
      ...tempUnits[0],
      traits: ['melee', 'phalanx'],
    });

    expect(marks.some((mark) => mark.text === 'Melee · Phalanx')).toBe(true);
  }, 1000);

  it('puts morale and the printed stats on a unit row', () => {
    expect.hasAssertions();
    const marks = unitCardListMarks({ ...tempUnits[0], cost: 8, morale: 2 }, 3);
    const morale = marks.find((mark) => mark.icon === 'morale');

    expect(morale?.text).toBe('2');
    expect(marks.at(-1)?.role).toBe('cost');
    expect(marks.at(-1)?.text).toBe('8');
    expect(marks.some((mark) => mark.text === '×3')).toBe(true);
    expect(marks.find((mark) => mark.label.startsWith('Rout'))?.icon).toBe(
      'rout',
    );
  }, 1000);

  it('gives a list the fact columns its rows use, in row order, without cost', () => {
    expect.hasAssertions();
    const plain = unitCardListMarks({ ...tempUnits[0], traits: [] });
    const counted = unitCardListMarks(
      { ...tempUnits[0], traits: ['melee'] },
      2,
    );

    const stats = [
      'morale',
      'attack',
      'range',
      'speed',
      'flexibility',
      'reverse',
      'retreat',
      'rout',
    ];

    expect(cardListGroups([{ marks: plain }])).toStrictEqual(stats);
    expect(
      cardListGroups([{ marks: plain }, { marks: counted }]),
    ).toStrictEqual([...stats, 'traits', 'count']);
  }, 1000);

  it('heads a stat column with its icon and the rest with words, and says which take a line', () => {
    expect.hasAssertions();

    expect(cardListHeading('attack')).toStrictEqual({
      text: 'Attack',
      icon: 'attack',
      length: 'short',
    });
    expect(cardListHeading('round')).toStrictEqual({
      text: 'Round effect',
      icon: 'none',
      length: 'long',
    });
  }, 1000);
});
