import type { Event } from '@classicalmoser/prevail-rules/domain';
import type { EventStreamStorage, PortResponse } from '@ports';
import { composeRoundKey } from './composeRoundKey';

/**
 * Copy the buffer and freeze it so a caller cannot append through the returned list.
 * The map keeps the mutable buffer. That buffer is how this store appends.
 */
function frozenCopy<T>(items: readonly T[]): readonly T[] {
  const copy = [...items];
  const frozen = Object.freeze(copy);

  // The caller gets a list nobody can append to.
  return frozen;
}

// TODO(composition): re-implements `createInMemoryEventStreamStorage` from `@classicalmoser/prevail-rules/application`. Compared: the rules' version fails `addEventToStream` when no stream exists (this one creates it), its `newEventStream` overwrites (this refuses a duplicate), its flush of a missing stream is a fault (here ok) and its truncate has no range check. Which the engine expects is the question to settle; see TODO(wrong) below.
/**
 * In-memory {@link EventStreamStorage}, keyed by game and round.
 * The local engine's log of each round's events, in a `Map`.
 * A new map is allocated per call. Mount the result once with the engine.
 */
function createEventStreamStorage(): EventStreamStorage {
  const streams = new Map<string, Event[]>();

  /**
   * Load the ordered event list for a game round, or `undefined` if no stream exists yet.
   */
  const getEventStream = async (
    gameId: string,
    roundNumber: number,
  ): Promise<PortResponse<readonly Event[] | undefined>> => {
    const key = composeRoundKey(gameId, roundNumber);
    // A round with no stream yet is an ordinary answer.
    const events = streams.get(key);
    if (events === undefined) {
      const missing: PortResponse<readonly Event[] | undefined> = {
        result: true,
        data: undefined,
      };

      // The engine is told the round has no events yet.
      return missing;
    }
    const data = frozenCopy(events);
    const found: PortResponse<readonly Event[] | undefined> = {
      result: true,
      data,
    };

    // The engine gets the round's events, in order, as a read-only list.
    return found;
  };

  /**
   * Append an event to the stream, creating the stream if this is the first event for that round.
   */
  const addEventToStream = async (
    gameId: string,
    roundNumber: number,
    event: Event,
  ): Promise<PortResponse<readonly Event[] | undefined>> => {
    const key = composeRoundKey(gameId, roundNumber);
    // TODO(wrong): the rules' store fails an add when no stream was opened with `newEventStream`; this one opens it silently. If the engine relies on that failure to detect a skipped `newEventStream`, it will not see it here.
    let list = streams.get(key);
    if (list === undefined) {
      list = [];
      streams.set(key, list);
    }
    list.push(event);
    const nextStream = frozenCopy(list);
    const appended: PortResponse<readonly Event[] | undefined> = {
      result: true,
      data: nextStream,
    };

    // The engine gets the stream as it now stands, new event last.
    return appended;
  };

  /**
   * Remove the stream for a round after it has been persisted or abandoned.
   */
  const flushEventStream = async (
    gameId: string,
    roundNumber: number,
  ): Promise<PortResponse<void>> => {
    const key = composeRoundKey(gameId, roundNumber);
    // Flushing a stream that is not there is not a fault here.
    streams.delete(key);
    const flushed: PortResponse<void> = { result: true, data: undefined };

    // The engine is told the stream is gone.
    return flushed;
  };

  /**
   * Start an empty stream for a round. Fails if a stream already exists for that key.
   */
  const newEventStream = async (
    gameId: string,
    roundNumber: number,
  ): Promise<PortResponse<readonly Event[]>> => {
    const key = composeRoundKey(gameId, roundNumber);
    // A round has one stream; opening a second would lose its events.
    if (streams.has(key)) {
      const duplicate: PortResponse<readonly Event[]> = {
        result: false,
        errorReason: 'Event stream already exists for this game and round',
      };

      // The engine is told the round already has a stream.
      return duplicate;
    }
    const empty: Event[] = [];
    streams.set(key, empty);
    const data = frozenCopy(empty);
    const created: PortResponse<readonly Event[]> = { result: true, data };

    // The engine gets the new, empty stream.
    return created;
  };

  /**
   * Drop events from `firstEventToRemove` through the end of the stream; return the truncated list.
   */
  const truncateEventStream = async (
    gameId: string,
    roundNumber: number,
    firstEventToRemove: number,
  ): Promise<PortResponse<readonly Event[]>> => {
    const key = composeRoundKey(gameId, roundNumber);
    // Truncating is an undo of a round's tail, so the stream must exist.
    const list = streams.get(key);
    if (list === undefined) {
      const missing: PortResponse<readonly Event[]> = {
        result: false,
        errorReason: 'Event stream not found',
      };

      // The engine is told there is nothing to truncate.
      return missing;
    }

    // An index outside the list is a caller fault, refused, not clamped.
    if (firstEventToRemove < 0 || firstEventToRemove > list.length) {
      const outOfRange: PortResponse<readonly Event[]> = {
        result: false,
        errorReason: 'firstEventToRemove out of range for event stream',
      };

      // The engine is told the index was wrong.
      return outOfRange;
    }
    list.splice(firstEventToRemove);
    const data = frozenCopy(list);
    const truncated: PortResponse<readonly Event[]> = { result: true, data };

    // The engine gets the kept events.
    return truncated;
  };

  // The five operations the engine's log port asks for.
  const storage: EventStreamStorage = {
    getEventStream,
    addEventToStream,
    flushEventStream,
    newEventStream,
    truncateEventStream,
  };

  // The caller gets the store, empty.
  return storage;
}

export { createEventStreamStorage };
