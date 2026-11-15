import type {
  GameBotVsBot,
  GameBotVsBotConnectArgs,
  GameBotVsBotConnection,
  GameBotVsBotOutbound,
} from '@ports';
import { createFakeSocket } from './createFakeSocket';
import type { FakeSocket } from './createFakeSocket';

/** One watch connection the client opened, with the controls the test plays the server through. */
type FakeBotVsBotConnection = GameBotVsBotConnection &
  FakeSocket<GameBotVsBotOutbound> & {
    /** How many steps the client asked for. */
    steps: () => number;
  };

/** A bot-vs-bot watch port whose connections the test plays. */
interface FakeGameBotVsBot {
  /** The port to hand to code under test, in place of the real adapter. */
  gameBotVsBot: GameBotVsBot;
  /** Every connection opened, oldest first. */
  connections: FakeBotVsBotConnection[];
  /** The arguments of every connect, oldest first. */
  connectArgs: GameBotVsBotConnectArgs[];
  /** Make the next connects fail with this error, as a socket that cannot open. */
  failConnects: (error: Error) => void;
}

/** Build a watch port that opens fake connections until the test says otherwise. */
function createFakeGameBotVsBot(): FakeGameBotVsBot {
  // The record of what the client opened and asked, for the test to read back.
  const connections: FakeBotVsBotConnection[] = [];
  const connectArgs: GameBotVsBotConnectArgs[] = [];

  // Set by `failConnects` to play a server that cannot be reached.
  const failure: { error: Error | undefined } = { error: undefined };

  const gameBotVsBot: GameBotVsBot = {
    connect: (args) => {
      connectArgs.push(args);

      // A refused connect rejects, as a socket that fails to open would.
      if (failure.error !== undefined) {
        return Promise.reject(failure.error);
      }
      const socket = createFakeSocket<GameBotVsBotOutbound>();
      const counted = { steps: 0 };
      const connection: FakeBotVsBotConnection = {
        ...socket,
        step: () => {
          // A socket that is not open refuses the request, and the client must hear that.
          if (!socket.isOpen()) {
            return false;
          }
          counted.steps += 1;
          return true;
        },
        steps: () => counted.steps,
      };
      connections.push(connection);
      // The caller gets an open connection the test now plays as the server.
      return Promise.resolve(connection);
    },
  };

  const fake: FakeGameBotVsBot = {
    gameBotVsBot,
    connections,
    connectArgs,
    failConnects: (error) => {
      failure.error = error;
    },
  };
  // The caller gets the port and the controls to play the server.
  return fake;
}

export {
  createFakeGameBotVsBot,
  type FakeBotVsBotConnection,
  type FakeGameBotVsBot,
};
