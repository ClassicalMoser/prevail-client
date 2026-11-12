import type { EngineStorage } from '@ports';
import { createEventStreamStorage } from './eventStreamStorage';
import { createGameStorage } from './gameStorage';
import { createRoundSnapshotStorage } from './roundSnapshotStorage';

/**
 * In-memory storage for the local rules engine. Each call builds empty maps,
 * so composition calls it once and hands the result to application.
 */
function createEngineStorage(): EngineStorage {
  const storage: EngineStorage = {
    gameStorage: createGameStorage(),
    eventStreamStorage: createEventStreamStorage(),
    roundSnapshotStorage: createRoundSnapshotStorage(),
  };
  return storage;
}

export { createEngineStorage };
