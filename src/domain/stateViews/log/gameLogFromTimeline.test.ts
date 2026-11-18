import { createEmptyGameState } from '@classicalmoser/prevail-rules/domain';
import { gameLogFromTimeline } from './gameLogFromTimeline';

const state = createEmptyGameState('mini');

describe('gameLogFromTimeline function', () => {
  it('lists the opening, each event read and a reload, each naming its point', () => {
    expect.hasAssertions();
    const log = gameLogFromTimeline([
      { state, event: undefined },
      {
        state,
        event: {
          eventType: 'playerChoice',
          choiceType: 'moveCommander',
          player: 'white',
          from: 'A-1',
          to: 'A-2',
        },
      },
      {
        state,
        event: {
          eventType: 'gameEffect',
          effectType: 'completeIssuingCommands',
        },
      },
      { state, event: undefined },
    ]);

    expect(log.map((entry) => [entry.at, entry.text])).toStrictEqual([
      [0, 'The game as this table opened it'],
      [1, 'moved the commander from A-1 to A-2'],
      [3, 'Reloaded from the server; some events before this may be missing'],
    ]);
  }, 1000);

  it('is empty before the table has a state', () => {
    expect.hasAssertions();

    expect(gameLogFromTimeline([])).toStrictEqual([]);
  }, 1000);

  it('lists record points it cannot show, counting rounds by their ends', () => {
    expect.hasAssertions();
    const roundEnd = {
      eventType: 'gameEffect',
      effectType: 'roundEnd',
    } as const;
    const log = gameLogFromTimeline([
      { state: undefined, event: roundEnd },
      { state: undefined, event: roundEnd },
    ]);

    expect(log.map((entry) => [entry.round, entry.viewable])).toStrictEqual([
      [1, false],
      [2, false],
    ]);
  }, 1000);
});
