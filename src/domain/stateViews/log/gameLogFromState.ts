import type {
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import { eventLogLine } from './eventLogLine';

/** One entry of the game log as the drawer lists it. */
interface GameLogEntry {
  /** Stable while the entry is listed: its round and its place in the round. */
  key: string;
  /** The round it happened in. */
  round: number;
  /** The side whose choice it was, or none for what the rules did. */
  side: PlayerSide | undefined;
  /** What happened, in words. */
  text: string;
}

/**
 * The game log, oldest first, from the events the state holds: for now the
 * current round's, as this view received them. The rules are moving the
 * record to one stream for the whole game; when it arrives, this reads that
 * instead and the drawer does not change. Bookkeeping events are left out.
 */
function gameLogFromState(state: GameState | undefined): GameLogEntry[] {
  // No game, no log.
  if (state === undefined) {
    return [];
  }
  const round = state.currentRoundState.roundNumber;
  const entries: GameLogEntry[] = [];
  state.currentRoundState.events.forEach((event, index) => {
    const line = eventLogLine(event);
    if (line !== undefined) {
      entries.push({ key: `${round}-${index}`, round, ...line });
    }
  });

  // Every line a player reads, in the order it happened.
  return entries;
}

export { type GameLogEntry, gameLogFromState };
