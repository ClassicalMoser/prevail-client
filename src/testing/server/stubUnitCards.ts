import type { UnitCards } from '@ports';
import { unstubbed } from '@testing/unstubbed';

/** A unitCards port where only the methods a test passes in answer; any other throws. */
// TODO(composition): used only by `stubServerPorts`, which no spec uses; no spec stubs a server port yet (searched src/). Settle by a spec of a query hook that uses it, or by removing the stubs.
function stubUnitCards(methods: Partial<UnitCards> = {}): UnitCards {
  const port: UnitCards = {
    getAll: unstubbed('unitCards', 'getAll'),
    getCurrent: unstubbed('unitCards', 'getCurrent'),
    getById: unstubbed('unitCards', 'getById'),
    getStoredById: unstubbed('unitCards', 'getStoredById'),
    getByIds: unstubbed('unitCards', 'getByIds'),
    createDraft: unstubbed('unitCards', 'createDraft'),
    publishVersion: unstubbed('unitCards', 'publishVersion'),
    certifyLatest: unstubbed('unitCards', 'certifyLatest'),
    deleteEmpty: unstubbed('unitCards', 'deleteEmpty'),
    preview: unstubbed('unitCards', 'preview'),
    // What the test passes in wins over the throwing default.
    ...methods,
  };
  // The caller gets a port where only the stubbed methods answer.
  return port;
}

export { stubUnitCards };
