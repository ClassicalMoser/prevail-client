import { createEmptyGameState } from '@classicalmoser/prevail-rules/domain';
import type { Event, GameState } from '@classicalmoser/prevail-rules/domain';
import { gameLogFromState } from './gameLogFromState';

// An empty game whose round holds `events`.
function withEvents(events: Event[]): GameState {
  const empty = createEmptyGameState('mini');
  return {
    ...empty,
    currentRoundState: { ...empty.currentRoundState, events },
  };
}

describe('gameLogFromState function', () => {
  it('lists the round’s events a player reads, oldest first, keyed by place', () => {
    expect.hasAssertions();
    const log = gameLogFromState(
      withEvents([
        {
          eventType: 'playerChoice',
          choiceType: 'moveCommander',
          player: 'white',
          from: 'A-1',
          to: 'A-2',
        },
        {
          eventType: 'gameEffect',
          effectType: 'completeMoveCommandersPhase',
          remainingCommandsFirstPlayer: [],
          remainingCommandsSecondPlayer: [],
        },
        { eventType: 'gameEffect', effectType: 'roundEnd' },
      ]),
    );

    expect(log.map((entry) => [entry.key, entry.text])).toStrictEqual([
      ['0-0', 'moved the commander from A-1 to A-2'],
      ['0-2', 'The round ends'],
    ]);
  }, 1000);

  it('is empty before a game arrives', () => {
    expect.hasAssertions();

    expect(gameLogFromState(undefined)).toStrictEqual([]);
  }, 1000);
});
