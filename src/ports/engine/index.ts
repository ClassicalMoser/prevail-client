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
  gameStorage: GameStorage;
  eventStreamStorage: EventStreamStorage;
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
