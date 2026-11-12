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
  gameSeat: GameSeat;
  /** Every connection opened, oldest first. */
  connections: FakeSeatConnection[];
  /** The arguments of every connect, oldest first. */
  connectArgs: GameSeatConnectArgs[];
  /** Make the next connects fail with this error, as a socket that cannot open. */
  failConnects: (error: Error) => void;
}

/** Build a seat port that opens fake connections until the test says otherwise. */
function createFakeGameSeat(): FakeGameSeat {
  const connections: FakeSeatConnection[] = [];
  const connectArgs: GameSeatConnectArgs[] = [];
  const failure: { error: Error | undefined } = { error: undefined };

  const gameSeat: GameSeat = {
    connect: (args) => {
      connectArgs.push(args);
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
  };
  return fake;
}

export { createFakeGameSeat, type FakeGameSeat, type FakeSeatConnection };
