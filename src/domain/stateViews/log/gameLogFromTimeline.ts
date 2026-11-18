import type {
  GameState,
  Phase,
  PlayerSide,
  ProjectedEvent,
} from '@classicalmoser/prevail-rules/domain';
import { eventLogLine } from './eventLogLine';

/**
 * One point a table passed through: a state, and the event that led to it.
 * A point with no event is a state the server sent whole: where the table
 * opened, or where it was reloaded after a gap.
 */
interface TablePoint {
  /** The game as it stood at this point. */
  state: GameState;
  /** The event that led here, as this view received it; none for a snapshot. */
  event: ProjectedEvent | undefined;
}

/** One entry of the game log as the drawer lists it. */
interface GameLogEntry {
  /** Stable while the entry is listed: the point it stands for. */
  key: string;
  /** The point in the table's timeline this entry shows when chosen. */
  at: number;
  /** The round the game stood in at this point. */
  round: number;
  /** The phase it stood in, or none between phases. */
  phase: Phase | undefined;
  /** The side whose choice it was, or none for what the rules did. */
  side: PlayerSide | undefined;
  /** What happened, in words. */
  text: string;
}

// A state the server sent whole: the first is where this table opened; a later
// one replaced the table after a gap, so events may be missing just before it.
function snapshotLine(at: number): string {
  return at === 0
    ? 'The game as this table opened it'
    : 'Reloaded from the server; some events before this may be missing';
}

/**
 * The game log, oldest first, from a table's timeline: a line for each event
 * a player reads, and one for each state the server sent whole. Each entry
 * names its point, so choosing it shows the table there. Bookkeeping events
 * have no line, and the table is never shown at one.
 */
function gameLogFromTimeline(points: readonly TablePoint[]): GameLogEntry[] {
  const entries: GameLogEntry[] = [];
  points.forEach(({ state, event }, at) => {
    // Where the game stood at the point, for the slider's badges and ticks.
    const phaseState = state.currentRoundState.currentPhaseState;
    const where = {
      key: String(at),
      at,
      round: state.currentRoundState.roundNumber,
      phase: phaseState === 'none' ? undefined : phaseState.phase,
    };
    if (event === undefined) {
      entries.push({ ...where, side: undefined, text: snapshotLine(at) });
      return;
    }
    const line = eventLogLine(event);
    if (line !== undefined) {
      entries.push({ ...where, ...line });
    }
  });

  // Every point a player reads, in the order it happened.
  return entries;
}

export { type GameLogEntry, type TablePoint, gameLogFromTimeline };
