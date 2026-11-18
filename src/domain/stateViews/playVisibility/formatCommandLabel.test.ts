import type {
  Command,
  CommandSize,
  CommandType,
} from '@classicalmoser/prevail-rules/domain';

import { formatCommandLabel } from './formatCommandLabel';

function command(
  type: CommandType,
  size: CommandSize,
  number: number,
): Command {
  const value: Command = {
    type,
    size,
    number,
    restrictions: {
      restrictionType: 'none',
      inspirationRangeRestriction: -1,
    },
    modifiers: [],
  };
  return value;
}

describe('formatCommandLabel function', () => {
  it('names a move of several units in words', () => {
    expect.hasAssertions();
    const label = formatCommandLabel(command('movement', 'units', 2));

    expect(label).toBe('Move 2 units');
  }, 1000);

  it('names a single-line ranged attack without the enum key', () => {
    expect.hasAssertions();
    const label = formatCommandLabel(command('rangedAttack', 'lines', 1));

    expect(label).toBe('Ranged attack 1 line');
  }, 1000);
});
