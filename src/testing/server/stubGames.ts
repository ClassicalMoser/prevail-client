import type { Games } from '@ports';
import { unstubbed } from '@testing/unstubbed';

/** A games port where only the methods a test passes in answer; any other throws. */
// TODO(composition): used only by `stubServerPorts`, which no spec uses; no spec stubs a server port yet (searched src/). Settle by a spec of a query hook that uses it, or by removing the stubs.
function stubGames(methods: Partial<Games> = {}): Games {
  const games: Games = {
    createVsBot: unstubbed('games', 'createVsBot'),
    createBotVsBot: unstubbed('games', 'createBotVsBot'),
    createRoom: unstubbed('games', 'createRoom'),
    openRooms: unstubbed('games', 'openRooms'),
    joinRoom: unstubbed('games', 'joinRoom'),
    // What the test passes in wins over the throwing default.
    ...methods,
  };
  // The caller gets a port where only the stubbed methods answer.
  return games;
}

export { stubGames };
