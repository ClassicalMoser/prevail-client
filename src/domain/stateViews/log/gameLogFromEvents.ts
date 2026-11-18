import type {
  PlayerSide,
  ProjectedEvent,
} from '@classicalmoser/prevail-rules/domain';
import { eventLogLine } from './eventLogLine';

/** One entry of the game log as the drawer lists it. */
interface GameLogEntry {
  /** Stable while the entry is listed: its place in the events. */
  key: string;
  /** The side whose choice it was, or none for what the rules did. */
  side: PlayerSide | undefined;
  /** What happened, in words. */
  text: string;
}

/**
 * The game log, oldest first, from a run of events as one view received them:
 * the events a table has folded, or later a game's whole stream. Bookkeeping
 * events are left out.
 */
function gameLogFromEvents(events: readonly ProjectedEvent[]): GameLogEntry[] {
  const entries: GameLogEntry[] = [];
  events.forEach((event, index) => {
    const line = eventLogLine(event);
    if (line !== undefined) {
      entries.push({ key: String(index), ...line });
    }
  });

  // Every line a player reads, in the order it happened.
  return entries;
}

export { type GameLogEntry, gameLogFromEvents };
