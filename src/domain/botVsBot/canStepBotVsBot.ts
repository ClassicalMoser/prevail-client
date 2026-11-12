import type { BotVsBotStepStatus } from './botVsBotStepLabel';

/**
 * Whether the watch page may ask for another step.
 * A missing game, a step already in flight, a finished match, or a refused
 * step all say no. The opening position and a played step say yes.
 * Do not step while one is running — the next step would play the next choice.
 */
function canStepBotVsBot(args: {
  hasGame: boolean;
  pending: boolean;
  outcomeOngoing: boolean;
  stepStatus?: BotVsBotStepStatus;
}): boolean {
  const allowed =
    args.hasGame &&
    !args.pending &&
    args.outcomeOngoing &&
    args.stepStatus !== 'refused';
  return allowed;
}

export { canStepBotVsBot };
