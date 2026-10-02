import type { UnitFacing } from '@classicalmoser/prevail-rules/domain';
import { describe, expect, it } from 'vite-plus/test';
import { unitFacingLabel } from './unitFacingLabel';

describe('unit facing labels', () => {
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
