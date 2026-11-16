import { createEmptyGameState } from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  PlayerChoiceEvent,
} from '@classicalmoser/prevail-rules/domain';
import { createFakeGameSeat } from '@testing';
import type { FakeGameSeat, FakeSeatConnection } from '@testing';
import { createSeatStreamSession } from './seatStreamSession';
import type { SeatStreamSession } from './seatStreamSession';

/** Everything the session reported, in the order it reported it. */
interface Reports {
  statuses: string[];
  snapshots: GameState[];
  rejections: string[];
  faults: string[];
  unlocks: number;
  /** The send function last reported; `undefined` when the socket cannot send. */
  send: ((choice: PlayerChoiceEvent) => boolean) | undefined;
}

/** A seat session over a fake seat, with every report recorded. */
function seatSession(seat: FakeGameSeat): {
  session: SeatStreamSession;
  reports: Reports;
} {
  const reports: Reports = {
    statuses: [],
    snapshots: [],
    rejections: [],
    faults: [],
    unlocks: 0,
    send: undefined,
  };
  const session = createSeatStreamSession({
    gameId: 'game-1',
    side: 'white',
    connect: seat.gameSeat.connect,
    getAccessToken: () => Promise.resolve('token'),
    // No state yet: these specs never fold an event.
    gameState: (): GameState | undefined => undefined,
    gameMode: 'mini',
    onStatus: (status) => {
      reports.statuses.push(status);
    },
    onSnapshot: (state) => {
      reports.snapshots.push(state);
    },
    onFoldedState: () => {
      /* No event is folded in these specs. */
    },
    onCardFlights: () => {
      /* No event is folded in these specs. */
    },
    onMovePlayback: () => {
      /* A snapshot clears a replay; these specs do not read it. */
    },
    onRejected: (rejection) => {
      reports.rejections.push(rejection.errorReason);
    },
    onStreamFault: (reason) => {
      reports.faults.push(reason);
    },
    onUnlockPending: () => {
      reports.unlocks += 1;
    },
    onSendReady: (send) => {
      reports.send = send;
    },
  });
  return { session, reports };
}

/** The connection a started session opened. */
function opened(seat: FakeGameSeat): FakeSeatConnection {
  const connection = seat.connections.at(-1);
  if (connection === undefined) {
    throw new Error('The session did not connect.');
  }
  return connection;
}

/** A choice the seat could send. Its contents do not matter to the session. */
const choice: PlayerChoiceEvent = {
  eventType: 'playerChoice',
  choiceType: 'issueCommand',
  player: 'white',
  order: null,
};

/** How a seat's socket session talks to the server, played by a fake seat. */
describe('createSeatStreamSession function', () => {
  it('connects as its side and asks for a snapshot rather than trusting the open-time push', async () => {
    expect.hasAssertions();
    const seat = createFakeGameSeat();
    const { session } = seatSession(seat);
    await session.start();

    expect([
      seat.connectArgs[0]?.side,
      opened(seat).snapshotRequests(),
    ]).toStrictEqual(['white', 1]);
  }, 1000);

  it('shows a snapshot and stops waiting on the choice in flight', async () => {
    expect.hasAssertions();
    const seat = createFakeGameSeat();
    const { session, reports } = seatSession(seat);
    await session.start();
    const state = createEmptyGameState('mini');
    opened(seat).emit({ type: 'gameSnapshot', payload: state });

    expect([reports.snapshots, reports.unlocks]).toStrictEqual([[state], 1]);
  }, 1000);

  it('passes a rejection on and stops waiting', async () => {
    expect.hasAssertions();
    const seat = createFakeGameSeat();
    const { session, reports } = seatSession(seat);
    await session.start();
    opened(seat).emit({
      type: 'choiceRejected',
      payload: { result: false, errorReason: 'Not your turn' },
    });

    expect([reports.rejections, reports.unlocks]).toStrictEqual([
      ['Not your turn'],
      1,
    ]);
  }, 1000);

  it('reports a stream fault as a fault, not a rejection', async () => {
    expect.hasAssertions();
    const seat = createFakeGameSeat();
    const { session, reports } = seatSession(seat);
    await session.start();
    opened(seat).emit({
      type: 'streamFault',
      payload: {
        reason: 'The server sent a game state this client cannot read.',
      },
    });

    expect([reports.faults, reports.rejections]).toStrictEqual([
      ['The server sent a game state this client cannot read.'],
      [],
    ]);
  }, 1000);

  it('says a choice did not go out when the socket refuses it', async () => {
    expect.hasAssertions();
    const seat = createFakeGameSeat();
    const { session, reports } = seatSession(seat);
    await session.start();
    opened(seat).setOpen(false);

    expect([reports.send?.(choice), opened(seat).sent]).toStrictEqual([
      false,
      [],
    ]);
  }, 1000);

  it('reports an error status when the socket cannot open', async () => {
    expect.hasAssertions();
    const seat = createFakeGameSeat();
    seat.failConnects(new Error('refused'));
    const { session, reports } = seatSession(seat);
    await session.start();

    expect(reports.statuses).toStrictEqual(['connecting', 'error']);
  }, 1000);

  it('stops waiting on the choice in flight when the socket closes', async () => {
    expect.hasAssertions();
    const seat = createFakeGameSeat();
    const { session, reports } = seatSession(seat);
    await session.start();
    // The server goes away with a choice on the wire; no answer can come.
    opened(seat).setStatus('closed');

    expect([reports.statuses, reports.unlocks]).toStrictEqual([
      ['connecting', 'closed'],
      1,
    ]);
  }, 1000);

  it('stops waiting on the choice in flight when the socket cannot open', async () => {
    expect.hasAssertions();
    const seat = createFakeGameSeat();
    seat.failConnects(new Error('refused'));
    const { session, reports } = seatSession(seat);
    await session.start();

    expect(reports.unlocks).toBe(1);
  }, 1000);

  it('closes its connection and ignores the server once disposed', async () => {
    expect.hasAssertions();
    const seat = createFakeGameSeat();
    const { session, reports } = seatSession(seat);
    await session.start();
    const connection = opened(seat);
    session.dispose();
    connection.emit({
      type: 'gameSnapshot',
      payload: createEmptyGameState('mini'),
    });

    expect([connection.closed(), reports.snapshots]).toStrictEqual([true, []]);
  }, 1000);
});
