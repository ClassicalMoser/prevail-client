import { unitFacings } from '@classicalmoser/prevail-rules/domain';
import { turnFacing } from './turnFacing';

describe('turnFacing function', () => {
  it('turns one eighth each way when every facing is legal', () => {
    expect.hasAssertions();

    expect(turnFacing('north', 'clockwise', unitFacings)).toBe('northEast');
    expect(turnFacing('north', 'anticlockwise', unitFacings)).toBe('northWest');
  }, 1000);

  it('skips facings that are not legal and wraps round', () => {
    expect.hasAssertions();
    const legal = ['north', 'south'] as const;

    expect(turnFacing('north', 'clockwise', legal)).toBe('south');
    expect(turnFacing('south', 'clockwise', legal)).toBe('north');
  }, 1000);

  it('starts at north, or the first legal facing past it', () => {
    expect.hasAssertions();

    expect(turnFacing(undefined, 'clockwise', unitFacings)).toBe('north');
    expect(turnFacing(undefined, 'anticlockwise', ['east', 'west'])).toBe(
      'west',
    );
  }, 1000);

  it('answers nothing when no facing is legal', () => {
    expect.hasAssertions();

    expect(turnFacing('north', 'clockwise', [])).toBeUndefined();
  }, 1000);
});
