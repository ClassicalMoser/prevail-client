import type {
  EnginePorts,
  EventStreamStorage,
  GameStateChange,
  GameStateSubscriber,
  GameStorage,
  PortResponse,
  RoundSnapshotStorage,
} from '@classicalmoser/prevail-rules/application';

/**
 * Where the local rules engine keeps a game: the game record, each round's
 * event log, and the snapshot a round started from. The rules package defines
 * each store's interface; an adapter in `@infrastructure` implements them.
 * Application adds the parts of {@link EnginePorts} it owns itself: who
 * listens for new state, and the random source.
 */
interface EngineStorage {
  /** The game record the local engine reads and writes. */
  gameStorage: GameStorage;
  /** Each round's event log; replaying it rebuilds a round's state. */
  eventStreamStorage: EventStreamStorage;
  /** The state a round began from, so its log can be replayed. */
  roundSnapshotStorage: RoundSnapshotStorage;
}

export type {
  EnginePorts,
  EngineStorage,
  EventStreamStorage,
  GameStateChange,
  GameStateSubscriber,
  GameStorage,
  PortResponse,
  RoundSnapshotStorage,
};
