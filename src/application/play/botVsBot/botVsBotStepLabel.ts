import type { BotVsBotStepData } from '@classicalmoser/prevail-contracts';

/**
 * One sentence for the last step this watch page played.
 * No status yet means the board is still the opening position from create or get.
 * `stuck` is the end of useful stepping: another call returns the same board.
 */
function botVsBotStepLabel(status?: BotVsBotStepData['status']): string {
  if (status === undefined) {
    const opening = 'No choice has been played yet.';
    return opening;
  }
  if (status === 'awaitingChoice') {
    const ready = 'Ready for the next choice.';
    return ready;
  }
  if (status === 'gameOver') {
    const over = 'The game is over.';
    return over;
  }
  const stuck = 'No legal choice. The board is unchanged.';
  return stuck;
}

export { botVsBotStepLabel };
