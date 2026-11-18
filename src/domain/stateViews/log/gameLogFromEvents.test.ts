import { gameLogFromEvents } from './gameLogFromEvents';

describe('gameLogFromEvents function', () => {
  it('lists the events a player reads, oldest first, keyed by place', () => {
    expect.hasAssertions();
    const log = gameLogFromEvents([
      {
        eventType: 'playerChoice',
        choiceType: 'moveCommander',
        player: 'white',
        from: 'A-1',
        to: 'A-2',
      },
      { eventType: 'gameEffect', effectType: 'completeIssuingCommands' },
      { eventType: 'gameEffect', effectType: 'roundEnd' },
    ]);

    expect(log.map((entry) => [entry.key, entry.text])).toStrictEqual([
      ['0', 'moved the commander from A-1 to A-2'],
      ['2', 'The round ends'],
    ]);
  }, 1000);

  it('is empty for no events', () => {
    expect.hasAssertions();

    expect(gameLogFromEvents([])).toStrictEqual([]);
  }, 1000);
});
