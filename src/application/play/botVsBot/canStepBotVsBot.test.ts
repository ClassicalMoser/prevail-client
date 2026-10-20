import { canStepBotVsBot } from './canStepBotVsBot';

/** The step button's gate. Copy for each status lives in `botVsBotStepLabel`. */
describe('whether a bot-vs-bot watch can step', () => {
  it('allows the opening position and a waiting game, and refuses the rest', () => {
    expect.hasAssertions();

    const open = canStepBotVsBot({
      hasGame: true,
      pending: false,
      outcomeOngoing: true,
    });
    const ready = canStepBotVsBot({
      hasGame: true,
      pending: false,
      outcomeOngoing: true,
      stepStatus: 'awaitingChoice',
    });
    const missing = canStepBotVsBot({
      hasGame: false,
      pending: false,
      outcomeOngoing: true,
    });
    const pending = canStepBotVsBot({
      hasGame: true,
      pending: true,
      outcomeOngoing: true,
      stepStatus: 'awaitingChoice',
    });
    const stuck = canStepBotVsBot({
      hasGame: true,
      pending: false,
      outcomeOngoing: true,
      stepStatus: 'stuck',
    });
    const over = canStepBotVsBot({
      hasGame: true,
      pending: false,
      outcomeOngoing: false,
      stepStatus: 'gameOver',
    });

    expect([open, ready, missing, pending, stuck, over]).toStrictEqual([
      true,
      true,
      false,
      false,
      false,
      false,
    ]);
  }, 1000);
});
