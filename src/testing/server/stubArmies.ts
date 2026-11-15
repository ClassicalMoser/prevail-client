import type { Armies } from '@ports';
import { unstubbed } from '@testing/unstubbed';

/** An armies port where only the methods a test passes in answer; any other throws. */
// TODO(composition): used only by `stubServerPorts`, which no spec uses; no spec stubs a server port yet (searched src/). Settle by a spec of a query hook that uses it, or by removing the stubs.
function stubArmies(methods: Partial<Armies> = {}): Armies {
  const armies: Armies = {
    list: unstubbed('armies', 'list'),
    getById: unstubbed('armies', 'getById'),
    create: unstubbed('armies', 'create'),
    update: unstubbed('armies', 'update'),
    archive: unstubbed('armies', 'archive'),
    // What the test passes in wins over the throwing default.
    ...methods,
  };
  // The caller gets a port where only the stubbed methods answer.
  return armies;
}

export { stubArmies };
