import { createEngineStorage } from '@infrastructure';
import type { EngineStorage } from '@ports';

/**
 * Storage for the local rules engine in a test. The real adapter is already
 * in memory, so the double is that adapter: a test of application exercises
 * the same storage a played game uses, and there is no second copy to drift.
 */
function createFakeEngineStorage(): EngineStorage {
  // The real adapter is already in memory, so it needs no faking.
  const storage = createEngineStorage();
  // The caller gets fresh, empty storage for one test.
  return storage;
}

export { createFakeEngineStorage };
