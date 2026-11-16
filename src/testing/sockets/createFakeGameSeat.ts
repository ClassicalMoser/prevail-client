import type { PlayerChoiceEvent } from '@classicalmoser/prevail-rules/domain';
import type {
  GameSeat,
  GameSeatConnectArgs,
  GameSeatConnection,
  GameSeatOutbound,
} from '@ports';
import { createFakeSocket } from './createFakeSocket';
import type { FakeSocket } from './createFakeSocket';

/** One seat connection the client opened, with the controls the test plays the server through. */
type FakeSeatConnection = GameSeatConnection &
  FakeSocket<GameSeatOutbound> & {
    /** Every choice the client sent on this connection, in order. */
    sent: PlayerChoiceEvent[];
  };

/** A seat port whose connections the test plays, and what the client asked of it. */
interface FakeGameSeat {
  /** The port to hand to code under test, in place of the real adapter. */
  gameSeat: GameSeat;
  /** Every connection opened, oldest first. */
  connections: FakeSeatConnection[];
  /** The arguments of every connect, oldest first. */
  connectArgs: GameSeatConnectArgs[];
  /** Make the next connects fail with this error, as a socket that cannot open. */
  failConnects: (error: Error) => void;
  /** Let connects open again, as a server that has come back. */
  acceptConnects: () => void;
}

/** Build a seat port that opens fake connections until the test says otherwise. */
function createFakeGameSeat(): FakeGameSeat {
  // The record of what the client opened and asked, for the test to read back.
  const connections: FakeSeatConnection[] = [];
  const connectArgs: GameSeatConnectArgs[] = [];

  // Set by `failConnects` to play a server that cannot be reached.
  const failure: { error: Error | undefined } = { error: undefined };

  const gameSeat: GameSeat = {
    connect: (args) => {
      connectArgs.push(args);

      // A refused connect rejects, as a socket that fails to open would.
      if (failure.error !== undefined) {
        return Promise.reject(failure.error);
      }
      const socket = createFakeSocket<GameSeatOutbound>();
      const sent: PlayerChoiceEvent[] = [];
      const connection: FakeSeatConnection = {
        ...socket,
        sent,
        sendChoice: (choice) => {
          // A socket that is not open refuses the frame, and the client must hear that.
          if (!socket.isOpen()) {
            return false;
          }
          sent.push(choice);
          return true;
        },
      };
      connections.push(connection);
      // The caller gets an open connection the test now plays as the server.
      return Promise.resolve(connection);
    },
  };

  const fake: FakeGameSeat = {
    gameSeat,
    connections,
    connectArgs,
    failConnects: (error) => {
      failure.error = error;
    },
    acceptConnects: () => {
      failure.error = undefined;
    },
  };
  // The caller gets the port and the controls to play the server.
  return fake;
}

export { createFakeGameSeat, type FakeGameSeat, type FakeSeatConnection };
