// What a spec reads: a double for each port, so application is tested without
// infrastructure. Lint refuses this import outside `*.test.ts`.
import { createFakeAuthPort } from './auth/createFakeAuthPort';
import type { FakeAuthPort } from './auth/createFakeAuthPort';
import { createFakeEngineStorage } from './engine/createFakeEngineStorage';
import { createFakeLocalGameSupplies } from './engine/createFakeLocalGameSupplies';
import { stubArmies } from './server/stubArmies';
import { stubCommandCards } from './server/stubCommandCards';
import { stubGames } from './server/stubGames';
import { stubServerPorts } from './server/stubServerPorts';
import { stubUnitCards } from './server/stubUnitCards';
import { createFakeGameBotVsBot } from './sockets/createFakeGameBotVsBot';
import type {
  FakeBotVsBotConnection,
  FakeGameBotVsBot,
} from './sockets/createFakeGameBotVsBot';
import { createFakeGameSeat } from './sockets/createFakeGameSeat';
import type {
  FakeGameSeat,
  FakeSeatConnection,
} from './sockets/createFakeGameSeat';
import { unstubbed } from './unstubbed';

export {
  createFakeAuthPort,
  createFakeEngineStorage,
  createFakeGameBotVsBot,
  createFakeGameSeat,
  createFakeLocalGameSupplies,
  stubArmies,
  stubCommandCards,
  stubGames,
  stubServerPorts,
  stubUnitCards,
  unstubbed,
  type FakeAuthPort,
  type FakeBotVsBotConnection,
  type FakeGameBotVsBot,
  type FakeGameSeat,
  type FakeSeatConnection,
};
