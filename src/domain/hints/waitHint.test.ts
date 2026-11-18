import type {
  Command,
  CommandSize,
  CommandType,
} from '@classicalmoser/prevail-rules/domain';

import { waitHint } from './waitHint';

// -1 is the rules' "no inspiration range" (§4.2.7); the hint words only the
// command's type, number and size, so no restriction is needed.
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

describe('waitHint function', () => {
  it('names remaining commands in words while waiting to issue', () => {
    expect.hasAssertions();
    const hint = waitHint({
      options: undefined,
      side: 'white',
      phaseSummary: {
        kind: 'phase',
        phase: 'issueCommands',
        step: 'firstPlayerResolveCommands',
      },
      remaining: {
        white: [command('movement', 'units', 2)],
      },
      // Empty slots are enough: in Phase 3 the hint is decided before the card
      // slots are read.
      playCardSlots: {
        white: { kind: 'empty', label: 'No card yet' },
        black: { kind: 'empty', label: 'No card yet' },
      },
    });

    expect(hint).toBe(
      'Waiting for Black to finish resolving — then White issues: Move 2 units',
    );
  }, 1000);
});
