import type { GameLogEntry } from './gameLogFromTimeline';

/** A graduation per line while there are at most this many lines. */
const linesForTicks = 30;
/**
 * A long game is one past this round: its graduations are one per round, and
 * round 0's number is left off, where it would crowd round 1's.
 */
const longGameRound = 10;

/** What the log's slider marks along its slot, by the place of each line. */
interface LogSliderMarks {
  /**
   * A number where each round begins: the line's place and the round. A long
   * game leaves round 0 unnumbered.
   */
  rounds: { index: number; round: number }[];
  /** A graduation for each line, each phase or each round. */
  ticks: number[];
}

/**
 * The marks along the log's slider: the round's number where each round
 * begins, and a graduation per line while the lines are few (about 30), per
 * phase while the rounds are few (about 10), and per round past that. Past
 * about 10 rounds the slot is too crowded at its top to number round 0.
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
  const long = (rounds.at(-1)?.round ?? 0) > longGameRound;
  const numbered = long ? rounds.filter(({ round }) => round !== 0) : rounds;
  // Few lines: one graduation each.
  if (entries.length <= linesForTicks) {
    return { rounds: numbered, ticks: entries.map((_, index) => index) };
  }
  // Few rounds: one where each phase begins.
  if (!long) {
    return { rounds: numbered, ticks: phaseStarts };
  }

  // A long game: one where each round begins.
  return { rounds: numbered, ticks: rounds.map(({ index }) => index) };
}

export { type LogSliderMarks, logSliderMarks };
