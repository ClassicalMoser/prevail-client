import type { Command } from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '@selection';
import { boardProgressHint } from './boardProgressHint';

function command(restrictions: Command['restrictions']): Command {
  const value: Command = {
    type: 'movement',
    size: 'units',
    number: 2,
    restrictions,
    modifiers: [],
  };
  return value;
}

// A draft with no eligible unit is the case the restriction text explains, so
// `legalUnitCoordinates` is empty and nothing is selected.
function blockedIssue(restrictions: Command['restrictions']): SeatSelection {
  const selection: SeatSelection = {
    kind: 'issueCommand',
    command: command(restrictions),
    selected: [],
    lineStart: undefined,
    legalUnitCoordinates: [],
  };
  return selection;
}

describe('boardProgressHint function', () => {
  it('names required traits when no unit can take the command', () => {
    expect.hasAssertions();
    const hint = boardProgressHint(
      blockedIssue({
        restrictionType: 'trait',
        inspirationRangeRestriction: -1,
        traitRestrictions: ['javelin', 'missile'],
      }),
    );

    expect(hint).toBe('No eligible units (traits: javelin, missile · up to 2)');
  }, 1000);

  it('counts named unit types without mentioning traits', () => {
    expect.hasAssertions();
    const hint = boardProgressHint(
      blockedIssue({
        restrictionType: 'unitType',
        inspirationRangeRestriction: -1,
        unitRestrictions: ['00000000-0000-4000-8000-000000000001'],
      }),
    );

    expect(hint).toBe('No eligible units (1 named unit type · up to 2)');
  }, 1000);

  it('names an inspiration cap when there is no trait or unit-type filter', () => {
    expect.hasAssertions();
    const hint = boardProgressHint(
      blockedIssue({
        restrictionType: 'none',
        inspirationRangeRestriction: 3,
      }),
    );

    expect(hint).toBe('No eligible units (within inspiration 3 · up to 2)');
  }, 1000);

  it('says there are no restrictions for an open line command', () => {
    expect.hasAssertions();
    const selection: SeatSelection = {
      kind: 'issueCommand',
      command: {
        type: 'movement',
        size: 'lines',
        number: 1,
        restrictions: {
          restrictionType: 'none',
          inspirationRangeRestriction: -1,
        },
        modifiers: [],
      },
      selected: [],
      lineStart: undefined,
      legalUnitCoordinates: [],
    };
    const hint = boardProgressHint(selection);

    expect(hint).toBe('No eligible units (no restrictions)');
  }, 1000);
});
