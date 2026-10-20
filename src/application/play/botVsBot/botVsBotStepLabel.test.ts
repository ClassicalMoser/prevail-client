import { botVsBotStepLabel } from './botVsBotStepLabel';

/** The step control's sentence. The board itself comes from the returned game. */
describe('bot-vs-bot step label', () => {
  it('names the opening position and each status the step route returns', () => {
    expect.hasAssertions();

    const labels = [
      botVsBotStepLabel(),
      botVsBotStepLabel('awaitingChoice'),
      botVsBotStepLabel('gameOver'),
      botVsBotStepLabel('stuck'),
    ];

    expect(labels).toStrictEqual([
      'No choice has been played yet.',
      'Ready for the next choice.',
      'The game is over.',
      'No legal choice. The board is unchanged.',
    ]);
  }, 1000);
});
