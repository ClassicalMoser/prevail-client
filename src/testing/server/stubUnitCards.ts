import type { UnitCards } from '@ports';
import { unstubbed } from '@testing/unstubbed';

/** A unitCards port where only the methods a test passes in answer; any other throws. */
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
    ...methods,
  };
  return port;
}

export { stubUnitCards };
