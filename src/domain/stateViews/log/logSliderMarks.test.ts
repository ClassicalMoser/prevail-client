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

    // 48 lines: rounds 0 to 11.
    expect(logSliderMarks(lines(48)).ticks).toHaveLength(12);
  }, 1000);

  it('numbers round 0 while the game is short', () => {
    expect.hasAssertions();

    // 44 lines: rounds 0 to 10.
    expect(logSliderMarks(lines(44)).rounds[0]?.round).toBe(0);
  }, 1000);

  it('leaves round 0 unnumbered once the game is long', () => {
    expect.hasAssertions();
    const marks = logSliderMarks(lines(48));

    expect(marks.rounds[0]).toStrictEqual({ index: 4, round: 1 });
    // Round 0 still has its graduation.
    expect(marks.ticks[0]).toBe(0);
  }, 1000);
});
