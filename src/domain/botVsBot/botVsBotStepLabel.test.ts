import { botVsBotStepLabel } from './botVsBotStepLabel';

/** The step control's sentence. The board itself comes from the folded events. */
describe('botVsBotStepLabel function', () => {
  it('names the opening position and each step status', () => {
    expect.hasAssertions();

    const labels = [
      botVsBotStepLabel(),
      botVsBotStepLabel('played'),
      botVsBotStepLabel('refused'),
    ];

    expect(labels).toStrictEqual([
      'No choice has been played yet.',
      'Ready for the next choice.',
      'No legal choice. The board is unchanged.',
    ]);
  }, 1000);
});
