import type { GameLogEntry } from './gameLogFromTimeline';

/** A graduation per line while there are at most this many lines. */
const linesForTicks = 30;
/** A graduation per phase while the game has run at most this many rounds. */
const roundsForPhaseTicks = 20;

/** What the log's slider marks along its slot, by the place of each line. */
interface LogSliderMarks {
  /** A number where each round begins: the line's place and the round. */
  rounds: { index: number; round: number }[];
  /** A graduation for each line, each phase or each round. */
  ticks: number[];
}

/**
 * The marks along the log's slider: the round's number where each round
 * begins, and a graduation per line while the lines are few (about 30), per
 * phase while the rounds are few (about 20), and per round past that.
 */
function logSliderMarks(entries: readonly GameLogEntry[]): LogSliderMarks {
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
  // Few lines: one graduation each.
  if (entries.length <= linesForTicks) {
    return { rounds, ticks: entries.map((_, index) => index) };
  }
  // Few rounds: one where each phase begins.
  if (rounds.length <= roundsForPhaseTicks) {
    return { rounds, ticks: phaseStarts };
  }

  // A long game: one where each round begins.
  return { rounds, ticks: rounds.map(({ index }) => index) };
}

export { type LogSliderMarks, logSliderMarks };
