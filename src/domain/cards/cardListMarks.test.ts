import {
  tempCommandCards,
  tempUnits,
} from '@classicalmoser/prevail-rules/sampleValues';
import type { CommandCard } from '@classicalmoser/prevail-rules/domain';
import {
  cardListHeading,
  commandCardListMarks,
  unitCardListMarks,
} from './cardListMarks';

// What the player reads in a mark: its text, or for an icon-only mark its label.
function shownMark(mark: { text: string; label: string }): string {
  if (mark.text === '') {
    return mark.label;
  }
  return mark.text;
}

describe('commandCardListMarks and unitCardListMarks functions', () => {
  it('names initiative, commit stats, command, support, and cost', () => {
    expect.hasAssertions();
    // A sample card with every field the row reads set, so each mark comes from
    // a known value; -1 is the rules' "no inspiration range" (§4.2.7).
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

  it('shows each change as its stat and value, whom it reaches, and its range from the commander', () => {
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
    const marks = commandCardListMarks(card, new Map([['unit-1', 'Velites']]));
    const shown = (group: string): string[][] =>
      marks
        .filter((mark) => mark.group === group)
        .map((mark) => [String(mark.line), mark.icon, mark.text]);

    expect(shown('command')).toStrictEqual([
      ['0', 'none', 'Move 3 units'],
      ['1', 'attack', '+1'],
      ['2', 'none', 'Melee or Shock'],
      ['2', 'commander', '2'],
    ]);
    expect(
      marks.filter((mark) => mark.role === 'order').map((mark) => mark.text),
    ).toStrictEqual(['Move 3 units']);
    expect(shown('round')).toStrictEqual([
      ['0', 'defense', '+1'],
      ['1', 'none', 'Velites'],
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

  it('puts the stats, morale, limit, and cost on a unit row', () => {
    expect.hasAssertions();
    const marks = unitCardListMarks({
      ...tempUnits[0],
      cost: 8,
      morale: 2,
      limit: 4,
    });
    const morale = marks.find((mark) => mark.icon === 'morale');

    expect(morale?.text).toBe('2');
    expect(marks.at(-1)?.role).toBe('cost');
    expect(marks.at(-1)?.text).toBe('8');
    expect(marks.find((mark) => mark.group === 'limit')?.text).toBe('4');
    expect(marks.find((mark) => mark.label.startsWith('Rout'))?.icon).toBe(
      'rout',
    );
  }, 1000);

  it("lays a unit row's stats in order, morale last", () => {
    expect.hasAssertions();
    const icons = unitCardListMarks(tempUnits[0])
      .filter((mark) => mark.group === 'stat')
      .map((mark) => mark.icon);

    expect(icons).toStrictEqual([
      'attack',
      'range',
      'speed',
      'flexibility',
      'reverse',
      'retreat',
      'rout',
      'morale',
    ]);
  }, 1000);

  it('gives each group a heading, and a lead where its facts need one', () => {
    expect.hasAssertions();

    expect(cardListHeading('stat')).toStrictEqual({ text: 'Stats' });
    expect(cardListHeading('round')).toStrictEqual({
      text: 'Round effect',
      lead: 'Round',
    });
  }, 1000);
});
