import type {
  Army,
  GameModeName,
  RandomSource,
} from '@classicalmoser/prevail-rules/domain';
import type {
  EnginePorts,
  GameStateChange,
  GameStateSubscriber,
  GameStorage,
  PortResponse,
} from '@classicalmoser/prevail-rules/application';

/**
 * Where the local rules engine keeps a game: the game record, which holds the
 * game's whole event stream and the latest state it led to. The rules package
 * defines the store's interface; composition builds it from the rules
 * package's own in-memory storage.
 * Application adds the parts of {@link EnginePorts} it owns itself: who
 * listens for new state, and the random source.
 */
interface EngineStorage {
  /**
   * The game record the local engine reads and writes: every event in order,
   * and the state the last one led to.
   */
  gameStorage: GameStorage;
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
  GameStateChange,
  GameStateSubscriber,
  GameStorage,
  PortResponse,
};
