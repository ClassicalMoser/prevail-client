import type { CommandCards } from '@ports';
import { unstubbed } from '@testing/unstubbed';

/** A commandCards port where only the methods a test passes in answer; any other throws. */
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
    ...methods,
  };
  return port;
}

export { stubCommandCards };
