/**
 * Where the watch stands after the last step.
 * `played` means a choice landed. `refused` means the server had none to play.
 * No status yet means the board is still the opening position.
 */
// Written by `useBotVsBotTable` after each step it asked for; read by
// `botVsBotStepLabel` and `canStepBotVsBot`.
type BotVsBotStepStatus = 'played' | 'refused';

/**
 * One sentence for the last step this watch page asked for.
 * `refused` is the end of useful stepping: another step plays nothing.
 */
// Total: every status, and none, has a sentence. Caller: `useBotVsBotTable`,
// which shows the sentence beside the Step control.
function botVsBotStepLabel(status?: BotVsBotStepStatus): string {
  // No step has been asked for, so the watcher is looking at the opening
  // position.
  if (status === undefined) {
    const opening = 'No choice has been played yet.';

    // The caller gets the line for an untouched board.
    return opening;
  }

  // The last step landed, so the watcher may ask for another.
  if (status === 'played') {
    const ready = 'Ready for the next choice.';

    // The caller gets the line that invites the next step.
    return ready;
  }

  // The server had no choice to play, so stepping again changes nothing; the
  // watcher is told the board is as it was.
  const refused = 'No legal choice. The board is unchanged.';

  // The caller gets the line that says stepping has run out.
  return refused;
}

export { botVsBotStepLabel };
export type { BotVsBotStepStatus };
