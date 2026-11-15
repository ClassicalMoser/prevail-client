import type { CommandCards } from '@ports';
import { unstubbed } from '@testing/unstubbed';

/** A commandCards port where only the methods a test passes in answer; any other throws. */
// TODO(composition): used only by `stubServerPorts`, which no spec uses; no spec stubs a server port yet (searched src/). Settle by a spec of a query hook that uses it, or by removing the stubs.
function stubCommandCards(methods: Partial<CommandCards> = {}): CommandCards {
  const port: CommandCards = {
    getAll: unstubbed('commandCards', 'getAll'),
    getCurrent: unstubbed('commandCards', 'getCurrent'),
    getById: unstubbed('commandCards', 'getById'),
    getStoredById: unstubbed('commandCards', 'getStoredById'),
    getByIds: unstubbed('commandCards', 'getByIds'),
    createDraft: unstubbed('commandCards', 'createDraft'),
    publishVersion: unstubbed('commandCards', 'publishVersion'),
    certifyLatest: unstubbed('commandCards', 'certifyLatest'),
    deleteEmpty: unstubbed('commandCards', 'deleteEmpty'),
    preview: unstubbed('commandCards', 'preview'),
    // What the test passes in wins over the throwing default.
    ...methods,
  };
  // The caller gets a port where only the stubbed methods answer.
  return port;
}

export { stubCommandCards };
