import type { BotVsBotStepData } from '@classicalmoser/prevail-contracts';

/**
 * Whether the watch page may post another step.
 * A missing game, a request already in flight, a finished match, or a stuck
 * selector all refuse. `awaitingChoice` and the opening position allow it.
 * Do not retry a step that is still running — that call would play the next choice.
 */
function canStepBotVsBot(args: {
  hasGame: boolean;
  pending: boolean;
  outcomeOngoing: boolean;
  stepStatus?: BotVsBotStepData['status'];
}): boolean {
  if (!args.hasGame || args.pending || !args.outcomeOngoing) {
    const blocked = false;
    return blocked;
  }
  if (args.stepStatus === 'stuck' || args.stepStatus === 'gameOver') {
    const blocked = false;
    return blocked;
  }
  const allowed = true;
  return allowed;
}

export { canStepBotVsBot };
