import type { BotVsBotStepStatus } from './botVsBotStepLabel';

/**
 * Whether the watch page may ask for another step.
 * A missing game, a step already in flight, a finished match, or a refused
 * step all say no. The opening position and a played step say yes.
 * Do not step while one is running — the next step would play the next choice.
 */
// Called by `useBotVsBotTable`, which also requires an open stream before it
// enables the Step control. Total: it only reads its arguments.
function canStepBotVsBot(args: {
  /** A game snapshot has arrived, so there is a board to step. */
  hasGame: boolean;
  /** A step is already in flight; a second would play the next choice. */
  pending: boolean;
  /** The match has not ended (§11), so a choice may still be played. */
  outcomeOngoing: boolean;
  /** How the last step went, if one was asked for. */
  stepStatus?: BotVsBotStepStatus;
}): boolean {
  // Each condition keeps the watcher from asking for a step that would play
  // nothing or play twice: no board, a step running, a finished match, or a
  // server that already had no choice to play.
  const allowed =
    args.hasGame &&
    !args.pending &&
    args.outcomeOngoing &&
    args.stepStatus !== 'refused';

  // The caller gets whether the Step control may be offered.
  return allowed;
}

export { canStepBotVsBot };
