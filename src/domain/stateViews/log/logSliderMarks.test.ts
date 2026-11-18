import type { Phase } from '@classicalmoser/prevail-rules/domain';
import type { GameLogEntry } from './gameLogFromTimeline';
import { logSliderMarks } from './logSliderMarks';

// A line in a round and phase; its words do not matter here.
function line(round: number, phase: Phase): GameLogEntry {
  return {
    key: '',
    at: 0,
    viewable: true,
    round,
    phase,
    side: undefined,
    text: '',
  };
}

// `count` lines, two to a phase and four to a round.
function lines(count: number): GameLogEntry[] {
  return Array.from({ length: count }, (_, index) =>
    line(Math.floor(index / 4), index % 4 < 2 ? 'playCards' : 'issueCommands'),
  );
}

describe('logSliderMarks function', () => {
  it('numbers the line where each round begins', () => {
    expect.hasAssertions();

    expect(logSliderMarks(lines(8)).rounds).toStrictEqual([
      { index: 0, round: 0 },
      { index: 4, round: 1 },
    ]);
  }, 1000);

  it('marks every line while the lines are few', () => {
    expect.hasAssertions();

    expect(logSliderMarks(lines(30)).ticks).toHaveLength(30);
  }, 1000);

  it('marks each phase once the lines are many', () => {
    expect.hasAssertions();

    // 40 lines: ten rounds of two phases each.
    expect(logSliderMarks(lines(40)).ticks).toHaveLength(20);
  }, 1000);

  it('marks only each round once the rounds are many', () => {
    expect.hasAssertions();

    // 100 lines: twenty-five rounds.
    expect(logSliderMarks(lines(100)).ticks).toHaveLength(25);
  }, 1000);
});
