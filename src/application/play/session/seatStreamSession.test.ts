import { createEmptyGameState } from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  PlayerChoiceEvent,
  AuthoritativeProjectedGame,
  Event,
} from '@classicalmoser/prevail-rules/domain';
import type { TablePoint } from '@stateViews';
import { createFakeGameSeat } from '@testing';
import type { FakeGameSeat, FakeSeatConnection } from '@testing';
import { createSeatStreamSession } from './seatStreamSession';
import type { SeatStreamSession } from './seatStreamSession';

/** Everything the session reported, in the order it reported it. */
interface Reports {
  statuses: string[];
  records: { state: GameState; points: readonly TablePoint[] }[];
  snapshots: GameState[];
  rejections: string[];
  faults: string[];
  unlocks: number;
  /** The send function last reported; `undefined` when the socket cannot send. */
  send: ((choice: PlayerChoiceEvent) => boolean) | undefined;
}

/** A seat session over a fake seat, with every report recorded. */
function seatSession(
  seat: FakeGameSeat,
  getAccessToken: () => Promise<string | undefined> = () =>
    Promise.resolve('token'),
  gameState: () => GameState | undefined = (): GameState | undefined =>
    undefined,
): {
  session: SeatStreamSession;
  reports: Reports;
} {
  const reports: Reports = {
    statuses: [],
    records: [],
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
    getAccessToken,
    // No state unless a spec folds an event onto one.
    gameState,
    gameMode: 'mini',
    onStatus: (status) => {
      reports.statuses.push(status);
    },
    onRecord: (state, points) => {
      reports.records.push({ state, points });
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
  choiceType: 'issueCommands',
  player: 'white',
  allocation: { allocationType: 'units', units: [] },
};

// A game that opened empty, with these events since.
const opening = createEmptyGameState('mini');
function record(events: readonly Event[]): AuthoritativeProjectedGame {
  return {
    visibility: 'authoritative',
    id: '00000000-0000-4000-8000-000000000001',
    gameMode: 'mini',
    whitePlayer: '00000000-0000-4000-8000-000000000002',
    blackPlayer: '00000000-0000-4000-8000-000000000003',
    openingState: opening,
    events,
    gameState: opening,
  };
}

// A commander move on a board with no commander: the rules cannot fold it.
const strayMove: PlayerChoiceEvent = {
  eventType: 'playerChoice',
  choiceType: 'moveCommander',
  player: 'white',
  to: 'A-2',
};

/** How a seat's socket session talks to the server, played by a fake seat. */
describe('createSeatStreamSession function', () => {
  it('connects as its side and asks for the whole game rather than trusting the open-time push', async () => {
    expect.hasAssertions();
    const seat = createFakeGameSeat();
    const { session } = seatSession(seat);
    await session.start();

    expect([
      seat.connectArgs[0]?.side,
      opened(seat).recordRequests(),
    ]).toStrictEqual(['white', 1]);
  }, 1000);

  it('replays a record from its opening state to the present', async () => {
    expect.hasAssertions();
    const seat = createFakeGameSeat();
    const { session, reports } = seatSession(seat);
    await session.start();
    opened(seat).emit({ type: 'gameRecord', payload: record([]) });

    expect([
      reports.records[0]?.points.length,
      reports.records[0]?.points[0]?.state,
      reports.faults,
    ]).toStrictEqual([1, opening, []]);
  }, 1000);

  it('lists the events after one that will not replay, and says why', async () => {
    expect.hasAssertions();
    const seat = createFakeGameSeat();
    const { session, reports } = seatSession(seat);
    await session.start();
    opened(seat).emit({
      type: 'gameRecord',
      payload: record([strayMove, strayMove]),
    });
    const points = reports.records[0]?.points ?? [];

    expect([
      points.map((point) => point.state !== undefined),
      reports.faults.length,
    ]).toStrictEqual([[true, false, true], 1]);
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

    // The drop set a reconnect going; the spec has what it came for.
    session.dispose();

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

  it('says a fold failed once the snapshot has replaced the board, so the fault is not wiped by it', async () => {
    expect.hasAssertions();
    const seat = createFakeGameSeat();
    // A game that has not begun: no choice can be applied to it.
    const state = createEmptyGameState('mini');
    const { session, reports } = seatSession(
      seat,
      () => Promise.resolve('token'),
      () => state,
    );
    await session.start();
    opened(seat).emit({ type: 'playerChoice', payload: choice });
    const beforeSnapshot = reports.faults.length;
    opened(seat).emit({ type: 'gameSnapshot', payload: state });

    expect([beforeSnapshot, reports.faults.length]).toStrictEqual([0, 1]);
  }, 1000);
});

/**
 * How a seat that was open comes back after its socket drops. The waits are
 * real timers, played forward by the spec.
 */
describe('createSeatStreamSession function, after a drop', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('opens a new socket after a wait and asks it for a snapshot', async () => {
    expect.hasAssertions();
    const seat = createFakeGameSeat();
    const { session } = seatSession(seat);
    await session.start();
    opened(seat).setStatus('closed');
    await vi.advanceTimersByTimeAsync(1000);

    expect([
      seat.connections.length,
      opened(seat).recordRequests(),
    ]).toStrictEqual([2, 1]);
  }, 1000);

  it('says Disconnected while it waits, then Connecting, then what the new socket says', async () => {
    expect.hasAssertions();
    const seat = createFakeGameSeat();
    const { session, reports } = seatSession(seat);
    await session.start();
    opened(seat).setStatus('closed');
    await vi.advanceTimersByTimeAsync(1000);
    opened(seat).setStatus('open');

    expect(reports.statuses).toStrictEqual([
      'connecting',
      'closed',
      'connecting',
      'open',
    ]);
  }, 1000);

  it('can send again once the new socket opens', async () => {
    expect.hasAssertions();
    const seat = createFakeGameSeat();
    const { session, reports } = seatSession(seat);
    await session.start();
    opened(seat).setStatus('closed');
    const whileDown = reports.send;
    await vi.advanceTimersByTimeAsync(1000);

    expect([
      whileDown,
      reports.send?.(choice),
      opened(seat).sent,
    ]).toStrictEqual([undefined, true, [choice]]);
  }, 1000);

  it('stays down when the player has signed out', async () => {
    expect.hasAssertions();
    const seat = createFakeGameSeat();
    // The fake seat opens without asking for a token, so the session asks
    // only when it would reconnect, and by then the player has signed out.
    const { session, reports } = seatSession(seat, () =>
      Promise.resolve(undefined),
    );
    await session.start();
    opened(seat).setStatus('closed');
    await vi.advanceTimersByTimeAsync(60_000);

    expect([seat.connections.length, reports.statuses.at(-1)]).toStrictEqual([
      1,
      'closed',
    ]);
  }, 1000);

  it('does not come back to a seat the server refused', async () => {
    expect.hasAssertions();
    const seat = createFakeGameSeat();
    const { session, reports } = seatSession(seat);
    await session.start();
    opened(seat).setStatus('refused');
    await vi.advanceTimersByTimeAsync(60_000);

    expect([seat.connections.length, reports.statuses.at(-1)]).toStrictEqual([
      1,
      'refused',
    ]);
  }, 1000);

  it('waits longer after each failed try, and gives up after about a minute', async () => {
    expect.hasAssertions();
    const seat = createFakeGameSeat();
    const { session, reports } = seatSession(seat);
    await session.start();
    seat.failConnects(new Error('down'));
    opened(seat).setStatus('closed');
    // The waits are one, two, four, eight, sixteen and thirty seconds.
    await vi.advanceTimersByTimeAsync(61_000);
    const tries = seat.connectArgs.length;
    await vi.advanceTimersByTimeAsync(600_000);

    expect([
      tries,
      seat.connectArgs.length,
      reports.statuses.at(-1),
    ]).toStrictEqual([7, 7, 'error']);
  }, 1000);

  it('starts its waits from the shortest again once the server sends a snapshot', async () => {
    expect.hasAssertions();
    const seat = createFakeGameSeat();
    const { session } = seatSession(seat);
    await session.start();
    // A first drop, two failed tries, and a socket that opens on the third.
    seat.failConnects(new Error('down'));
    opened(seat).setStatus('closed');
    await vi.advanceTimersByTimeAsync(1000 + 2000);
    seat.acceptConnects();
    await vi.advanceTimersByTimeAsync(4000);
    opened(seat).emit({
      type: 'gameSnapshot',
      payload: createEmptyGameState('mini'),
    });
    // The second drop is tried again after the shortest wait.
    opened(seat).setStatus('closed');
    await vi.advanceTimersByTimeAsync(1000);

    expect(seat.connections).toHaveLength(3);
  }, 1000);

  it('makes no try once the page has left', async () => {
    expect.hasAssertions();
    const seat = createFakeGameSeat();
    const { session } = seatSession(seat);
    await session.start();
    opened(seat).setStatus('closed');
    session.dispose();
    await vi.advanceTimersByTimeAsync(60_000);

    expect(seat.connectArgs).toHaveLength(1);
  }, 1000);
});
