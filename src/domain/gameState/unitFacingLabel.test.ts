import type { UnitFacing } from '@classicalmoser/prevail-rules/domain';

import { unitFacingLabel } from './unitFacingLabel';

describe('unitFacingLabel function', () => {
  it('names a compound facing without the camelCase key', () => {
    expect.hasAssertions();
    const facing: UnitFacing = 'northEast';
    const label = unitFacingLabel(facing);

    expect(label).toBe('northeast');
  }, 1000);

  it('names a cardinal facing', () => {
    expect.hasAssertions();
    const facing: UnitFacing = 'south';
    const label = unitFacingLabel(facing);

    expect(label).toBe('south');
  }, 1000);
});
