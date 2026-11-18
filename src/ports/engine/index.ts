import type {
  Army,
  GameModeName,
  RandomSource,
} from '@classicalmoser/prevail-rules/domain';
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
 * each store's interface; composition builds them from the rules package's own
 * in-memory storage.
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

/**
 * The two armies of a local game: what composition supplies for a mode. The
 * rest of the rules' `NewGame` (its ids) is application's to fill.
 */
interface LocalGameArmies {
  /** The army white fields. */
  whiteArmy: Army;
  /** The army black fields. */
  blackArmy: Army;
}

/**
 * What a local game draws on that is a choice, not a rule: where its chance
 * comes from, and which armies fight in a mode. Composition decides both and
 * hands them to application, as it does the storage.
 */
interface LocalGameSupplies {
  /** The random source the engine draws from; a played game draws for real. */
  random: RandomSource;
  /** The two armies the local game for a mode starts with. */
  armiesFor: (gameMode: GameModeName) => LocalGameArmies;
}

export type {
  EnginePorts,
  EngineStorage,
  LocalGameArmies,
  LocalGameSupplies,
  EventStreamStorage,
  GameStateChange,
  GameStateSubscriber,
  GameStorage,
  PortResponse,
  RoundSnapshotStorage,
};
