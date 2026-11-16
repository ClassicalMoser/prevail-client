import {
  createInMemoryEventStreamStorage,
  createInMemoryGameStorage,
  createInMemoryRoundSnapshotStorage,
} from '@classicalmoser/prevail-rules/application';
import type { EngineStorage } from '@ports';

/**
 * Storage for the local rules engine in a test. The rules package's
 * in-memory storage is what composition mounts, so the double is that storage:
 * a test of application exercises the same storage a played game uses, and
 * there is no second copy to drift.
 */
function createFakeEngineStorage(): EngineStorage {
  // The rules' storage is already in memory, so it needs no faking.
  const storage: EngineStorage = {
    gameStorage: createInMemoryGameStorage(),
    eventStreamStorage: createInMemoryEventStreamStorage(),
    roundSnapshotStorage: createInMemoryRoundSnapshotStorage(),
  };
  // The caller gets fresh, empty storage for one test.
  return storage;
}

export { createFakeEngineStorage };
