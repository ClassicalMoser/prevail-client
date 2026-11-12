import type { Games } from '@ports';
import { unstubbed } from '@testing/unstubbed';

/** A games port where only the methods a test passes in answer; any other throws. */
function stubGames(methods: Partial<Games> = {}): Games {
  const games: Games = {
    createVsBot: unstubbed('games', 'createVsBot'),
    createBotVsBot: unstubbed('games', 'createBotVsBot'),
    ...methods,
  };
  return games;
}

export { stubGames };
