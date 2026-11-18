import type {
  Command,
  CommandSize,
  CommandType,
  IssueCommandsPhaseState,
  IssueCommandsPhaseStep,
  PlayCardsPhaseState,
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

// The issue-commands phase at one step; the hint reads only the phase and
// step, so the lists are empty.
function issuePhase(step: IssueCommandsPhaseStep): IssueCommandsPhaseState {
  const phase: IssueCommandsPhaseState = {
    phase: 'issueCommands',
    step,
    remainingCommandsFirstPlayer: [],
    remainingUnitsFirstPlayer: [],
    remainingCommandsSecondPlayer: [],
    remainingUnitsSecondPlayer: [],
    currentCommandResolutionState: 'pending',
  };
  return phase;
}

// The play-cards phase while cards are still being chosen.
function playCardsPhase(): PlayCardsPhaseState {
  const phase: PlayCardsPhaseState = {
    phase: 'playCards',
    step: 'chooseCards',
  };
  return phase;
}

describe('waitHint function', () => {
  it('names remaining commands in words while waiting to issue', () => {
    expect.hasAssertions();
    // Black holds initiative and is resolving its orders; white waits.
    const hint = waitHint({
      options: undefined,
      side: 'white',
      phaseState: issuePhase('firstPlayerResolveCommands'),
      expected: {
        actionType: 'playerChoice',
        playerSource: 'black',
        choiceType: 'chooseMovingUnit',
      },
      remaining: {
        white: [command('movement', 'units', 2)],
        black: [],
      },
    });

    expect(hint).toBe(
      'Waiting for Black to finish resolving — then White issues: Move 2 units',
    );
  }, 1000);

  it('names the side issuing while this seat waits its turn', () => {
    expect.hasAssertions();
    // Black holds initiative and is issuing its orders; white waits.
    const hint = waitHint({
      options: undefined,
      side: 'white',
      phaseState: issuePhase('firstPlayerIssueCommands'),
      expected: {
        actionType: 'playerChoice',
        playerSource: 'black',
        choiceType: 'issueCommand',
      },
      remaining: undefined,
    });

    expect(hint).toBe('Waiting for Black…');
  }, 1000);

  it('waits for the other side to choose its card once this one has', () => {
    expect.hasAssertions();
    // White has laid its card, so the rules ask only black (§4.1.1).
    const hint = waitHint({
      options: undefined,
      side: 'white',
      phaseState: playCardsPhase(),
      expected: {
        actionType: 'playerChoice',
        playerSource: 'black',
        choiceType: 'chooseCard',
      },
      remaining: undefined,
    });

    expect(hint).toBe('Waiting for Black to select a command card…');
  }, 1000);
});
