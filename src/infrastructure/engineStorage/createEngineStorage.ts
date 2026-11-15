import type { EngineStorage } from '@ports';
import { createEventStreamStorage } from './eventStreamStorage';
import { createGameStorage } from './gameStorage';
import { createRoundSnapshotStorage } from './roundSnapshotStorage';

// TODO(composition): this builds the three storage ports by hand, as the rules package's `createInMemoryEnginePorts` does with its own `createInMemoryGameStorage`, `createInMemoryEventStreamStorage` and `createInMemoryRoundSnapshotStorage` (exported from `@classicalmoser/prevail-rules/application`). Compared: the rules' set also carries a random source and subscribers; the three stores differ in what they refuse, see the marks in each module. What would settle it: use the rules' stores, or say why the client needs stricter ones.
/**
 * In-memory storage for the local rules engine. Each call builds empty maps,
 * so composition calls it once and hands the result to application.
 */
function createEngineStorage(): EngineStorage {
  // The local engine runs the tutorial board on these. They hold a game only
  // while the page lives, which is all the tutorial needs. The maps hide
  // nothing from the outside world: nothing is persisted.
  const storage: EngineStorage = {
    gameStorage: createGameStorage(),
    eventStreamStorage: createEventStreamStorage(),
    roundSnapshotStorage: createRoundSnapshotStorage(),
  };

  // The caller (composition) gets the three stores for `CoreProvider`.
  return storage;
}

export { createEngineStorage };
