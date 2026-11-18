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

const entries = [
  line(1, 'playCards'),
  line(1, 'playCards'),
  line(1, 'issueCommands'),
  line(2, 'playCards'),
  line(2, 'playCards'),
];

describe('logSliderMarks function', () => {
  it('badges the line where each round begins', () => {
    expect.hasAssertions();

    expect(logSliderMarks(entries, 10).rounds).toStrictEqual([
      { index: 0, round: 1 },
      { index: 3, round: 2 },
    ]);
  }, 1000);

  it('ticks every line when there is room', () => {
    expect.hasAssertions();

    expect(logSliderMarks(entries, 10).ticks).toStrictEqual([0, 1, 2, 3, 4]);
  }, 1000);

  it('ticks where each phase begins when lines would crowd', () => {
    expect.hasAssertions();

    expect(logSliderMarks(entries, 4).ticks).toStrictEqual([0, 2, 3]);
  }, 1000);
});
