/** Hierarchical query keys for server games. */
export const gameKeys = {
  all: ['games'] as const,
  botVsBot: (gameId: string) => ['games', 'bot-vs-bot', gameId] as const,
};
