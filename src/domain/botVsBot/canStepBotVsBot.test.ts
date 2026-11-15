import { canStepBotVsBot } from './canStepBotVsBot';

/** The step button's gate. Copy for each status lives in `botVsBotStepLabel`. */
describe('canStepBotVsBot function', () => {
  it('allows the opening position and a played step, and refuses the rest', () => {
    expect.hasAssertions();

    // Each case below turns off exactly one of the gate's four conditions
    // (or none, for the two that must pass) and leaves the rest allowing.
    const open = canStepBotVsBot({
      hasGame: true,
      pending: false,
      outcomeOngoing: true,
    });
    const ready = canStepBotVsBot({
      hasGame: true,
      pending: false,
      outcomeOngoing: true,
      stepStatus: 'played',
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
      stepStatus: 'played',
    });
    const stuck = canStepBotVsBot({
      hasGame: true,
      pending: false,
      outcomeOngoing: true,
      stepStatus: 'refused',
    });
    const over = canStepBotVsBot({
      hasGame: true,
      pending: false,
      outcomeOngoing: false,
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
