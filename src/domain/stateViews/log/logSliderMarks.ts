import type { GameLogEntry } from './gameLogFromTimeline';

/** What the log's slider marks along its slot, by the place of each line. */
interface LogSliderMarks {
  /** A numbered badge where each round begins: the line's place and round. */
  rounds: { index: number; round: number }[];
  /** A tick for each line, or for each phase where lines would crowd. */
  ticks: number[];
}

/**
 * The marks along the log's slider: a badge with the round's number where a
 * round begins, and a tick per line, or, when more lines than `room` would
 * crowd the slot, a tick where each phase begins instead.
 */
function logSliderMarks(
  entries: readonly GameLogEntry[],
  room: number,
): LogSliderMarks {
  const rounds: { index: number; round: number }[] = [];
  const phaseStarts: number[] = [];
  entries.forEach((entry, index) => {
    const before = entries[index - 1];
    if (before === undefined || before.round !== entry.round) {
      rounds.push({ index, round: entry.round });
    }
    if (
      before === undefined ||
      before.round !== entry.round ||
      before.phase !== entry.phase
    ) {
      phaseStarts.push(index);
    }
  });
  const ticks =
    entries.length <= room ? entries.map((_, index) => index) : phaseStarts;

  // The badges and the ticks, by line.
  return { rounds, ticks };
}

export { type LogSliderMarks, logSliderMarks };
