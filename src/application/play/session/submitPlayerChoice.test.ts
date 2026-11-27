import { createEmptyGameState } from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  PlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import { createSeatSubmission } from './createSeatSubmission';
import { submitPlayerChoice } from './submitPlayerChoice';

/** Orders naming nobody: not a choice the rules ask for before setup. */
const choice: PlayerChoiceEvent = {
  eventType: 'playerChoice',
  choiceType: 'issueCommands',
  player: 'white',
  allocation: { allocationType: 'units', units: [] },
};

/** A socket send that records each choice it is handed. */
function recordingSend(
  sent: PlayerChoiceEvent[],
): () => (event: PlayerChoiceEvent) => boolean {
  return () => (event) => {
    sent.push(event);
    return true;
  };
}

describe('submitPlayerChoice function', () => {
  it('sends nothing the rules refuse, and says why', () => {
    expect.hasAssertions();
    const submission = createSeatSubmission();
    const sent: PlayerChoiceEvent[] = [];
    submitPlayerChoice(
      {
        submission,
        sendChoice: recordingSend(sent),
        gameState: () => createEmptyGameState('mini'),
      },
      choice,
    );

    expect([sent, submission.rejection()?.result]).toStrictEqual([[], false]);
  }, 1000);

  it('sends nothing before a game has arrived', () => {
    expect.hasAssertions();
    const submission = createSeatSubmission();
    const sent: PlayerChoiceEvent[] = [];
    submitPlayerChoice(
      {
        submission,
        sendChoice: recordingSend(sent),
        gameState: (): GameState | undefined => undefined,
      },
      choice,
    );

    expect([sent, submission.pending()]).toStrictEqual([[], false]);
  }, 1000);
});
