import type { Armies } from '@ports';
import { unstubbed } from '@testing/unstubbed';

/** An armies port where only the methods a test passes in answer; any other throws. */
function stubArmies(methods: Partial<Armies> = {}): Armies {
  const armies: Armies = {
    list: unstubbed('armies', 'list'),
    getById: unstubbed('armies', 'getById'),
    create: unstubbed('armies', 'create'),
    update: unstubbed('armies', 'update'),
    archive: unstubbed('armies', 'archive'),
    ...methods,
  };
  return armies;
}

export { stubArmies };
