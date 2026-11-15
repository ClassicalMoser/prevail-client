import type { ServerPorts } from '@ports';
import { unstubbed } from '@testing/unstubbed';
import { stubArmies } from './stubArmies';
import { stubCommandCards } from './stubCommandCards';
import { stubGames } from './stubGames';
import { stubUnitCards } from './stubUnitCards';

/**
 * Every server port, each fully unstubbed unless the test passes it in. Pass a
 * stub for the port the test exercises (`stubArmies({ list })`) or a fake
 * socket (`createFakeGameSeat().gameSeat`); anything else throws when called.
 */
// TODO(composition): no spec uses `stubServerPorts` (searched src/); the two socket fakes are used on their own. Settle by a spec of a query or mutation hook that provides it, or by removing it.
function stubServerPorts(ports: Partial<ServerPorts> = {}): ServerPorts {
  // Every port starts as one that throws when called, so a test that reaches
  // a port it did not pass in fails at the call, naming it.
  const server: ServerPorts = {
    armies: stubArmies(),
    games: stubGames(),
    gameSeat: { connect: unstubbed('gameSeat', 'connect') },
    gameBotVsBot: { connect: unstubbed('gameBotVsBot', 'connect') },
    commandCards: stubCommandCards(),
    unitCards: stubUnitCards(),
    ...ports,
  };
  // The caller gets all six ports; only those the test passed in answer.
  return server;
}

export { stubServerPorts };
