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
function stubServerPorts(ports: Partial<ServerPorts> = {}): ServerPorts {
  const server: ServerPorts = {
    armies: stubArmies(),
    games: stubGames(),
    gameSeat: { connect: unstubbed('gameSeat', 'connect') },
    gameBotVsBot: { connect: unstubbed('gameBotVsBot', 'connect') },
    commandCards: stubCommandCards(),
    unitCards: stubUnitCards(),
    ...ports,
  };
  return server;
}

export { stubServerPorts };
