import { createEmptyGameState } from '@classicalmoser/prevail-rules/domain';
import type { GameState } from '@classicalmoser/prevail-rules/domain';
import type { TablePoint } from '@stateViews';
import { createFakeGameBotVsBot } from '@testing';
import type { FakeBotVsBotConnection, FakeGameBotVsBot } from '@testing';
import { createBotVsBotSession } from './botVsBotSession';

/** Everything the session reported, and the step control it handed out. */
interface Reports {
  records: { state: GameState; points: readonly TablePoint[] }[];
  snapshots: GameState[];
  rejections: string[];
  faults: string[];
  settled: number;
  step: (() => boolean) | undefined;
}

/** A started watch session over a fake socket, with every report recorded. */
async function watching(fake: FakeGameBotVsBot): Promise<{
  reports: Reports;
  connection: FakeBotVsBotConnection;
  dispose: () => void;
}> {
  const reports: Reports = {
    records: [],
    snapshots: [],
    rejections: [],
    faults: [],
    settled: 0,
    step: undefined,
  };
  const session = createBotVsBotSession({
    gameId: 'game-1',
    connect: fake.gameBotVsBot.connect,
    getAccessToken: () => Promise.resolve('token'),
    // No state yet: these specs never fold an event.
    gameState: (): GameState | undefined => undefined,
    onStatus: () => {
      /* Status is the table stream's; these specs do not read it. */
    },
    onRecord: (state, points) => {
      reports.records.push({ state, points });
    },
    onSnapshot: (state) => {
      reports.snapshots.push(state);
    },
    onFolded: () => {
      /* No event is folded in these specs. */
    },
    onCardFlights: () => {
      /* No event is folded in these specs. */
    },
    onMovePlayback: () => {
      /* A snapshot clears a replay; these specs do not read it. */
    },
    onStepRejected: (rejection) => {
      reports.rejections.push(rejection.errorReason);
    },
    onStreamFault: (reason) => {
      reports.faults.push(reason);
    },
    onStepSettled: () => {
      reports.settled += 1;
    },
    onSendReady: (step) => {
      reports.step = step;
    },
  });
  await session.start();
  const connection = fake.connections.at(-1);
  if (connection === undefined) {
    throw new Error('The session did not connect.');
  }
  return { reports, connection, dispose: session.dispose };
}

/** How a bot-vs-bot watch talks to the server, played by a fake socket. */
describe('createBotVsBotSession function', () => {
  it('connects to the game and asks for a snapshot', async () => {
    expect.hasAssertions();
    const fake = createFakeGameBotVsBot();
    const { connection } = await watching(fake);

    expect([
      fake.connectArgs[0]?.gameId,
      connection.recordRequests(),
    ]).toStrictEqual(['game-1', 1]);
  }, 1000);

  it('hands out a step control that asks the server for one choice', async () => {
    expect.hasAssertions();
    const fake = createFakeGameBotVsBot();
    const { reports, connection } = await watching(fake);
    const asked = reports.step?.();

    expect([asked, connection.steps()]).toStrictEqual([true, 1]);
  }, 1000);

  it('ends the step and says why when the server plays nothing', async () => {
    expect.hasAssertions();
    const fake = createFakeGameBotVsBot();
    const { reports, connection } = await watching(fake);
    connection.emit({
      type: 'stepRejected',
      payload: { result: false, errorReason: 'No legal choice' },
    });

    expect([reports.settled, reports.rejections]).toStrictEqual([
      1,
      ['No legal choice'],
    ]);
  }, 1000);

  it('shows a snapshot and ends the step in flight', async () => {
    expect.hasAssertions();
    const fake = createFakeGameBotVsBot();
    const { reports, connection } = await watching(fake);
    const state = createEmptyGameState('mini');
    connection.emit({ type: 'gameSnapshot', payload: state });

    expect([reports.snapshots, reports.settled]).toStrictEqual([[state], 1]);
  }, 1000);

  it('ends the step in flight when the socket closes', async () => {
    expect.hasAssertions();
    const fake = createFakeGameBotVsBot();
    const { reports, connection } = await watching(fake);
    // The server goes away with a step asked for; no answer can come.
    connection.setStatus('closed');

    expect(reports.settled).toBe(1);
  }, 1000);

  it('closes its connection and ignores the server once disposed', async () => {
    expect.hasAssertions();
    const fake = createFakeGameBotVsBot();
    const { reports, connection, dispose } = await watching(fake);
    dispose();
    connection.emit({
      type: 'streamFault',
      payload: { reason: 'unreadable' },
    });

    expect([connection.closed(), reports.faults]).toStrictEqual([true, []]);
  }, 1000);
});

/**
 * A watch that was open comes back after its socket drops, as a seat does.
 * The waits are real timers, played forward by the spec.
 */
describe('createBotVsBotSession function, after a drop', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('opens a new socket after a wait, asks it for a snapshot, and can step again', async () => {
    expect.hasAssertions();
    const fake = createFakeGameBotVsBot();
    const { reports, connection } = await watching(fake);
    connection.setStatus('closed');
    await vi.advanceTimersByTimeAsync(1000);
    const reopened = fake.connections.at(-1);
    reports.step?.();

    expect([
      fake.connections.length,
      reopened?.recordRequests(),
      reopened?.steps(),
    ]).toStrictEqual([2, 1, 1]);
  }, 1000);
});
