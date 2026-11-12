/**
 * Where the watch stands after the last step.
 * `played` means a choice landed. `refused` means the server had none to play.
 * No status yet means the board is still the opening position.
 */
type BotVsBotStepStatus = 'played' | 'refused';

/**
 * One sentence for the last step this watch page asked for.
 * `refused` is the end of useful stepping: another step plays nothing.
 */
function botVsBotStepLabel(status?: BotVsBotStepStatus): string {
  if (status === undefined) {
    const opening = 'No choice has been played yet.';
    return opening;
  }
  if (status === 'played') {
    const ready = 'Ready for the next choice.';
    return ready;
  }
  const refused = 'No legal choice. The board is unchanged.';
  return refused;
}

export { botVsBotStepLabel };
export type { BotVsBotStepStatus };
